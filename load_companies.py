#!/usr/bin/env python3
"""Load company data from page_*.json files into PostgreSQL."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

import psycopg2
from psycopg2.extras import execute_values

DEFAULT_DATA_DIR = Path(__file__).resolve().parent
DEFAULT_TABLE = "companies"

CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS companies (
    id             TEXT PRIMARY KEY,
    name           TEXT NOT NULL,
    category       TEXT,
    city           TEXT,
    address        TEXT,
    rating         NUMERIC(2, 1),
    reviews_count  INTEGER NOT NULL DEFAULT 0,
    site           TEXT,
    phone          TEXT
);
"""

INSERT_SQL = """
INSERT INTO companies (
    id, name, category, city, address, rating, reviews_count, site, phone
) VALUES %s
ON CONFLICT (id) DO UPDATE SET
    name          = EXCLUDED.name,
    category      = EXCLUDED.category,
    city          = EXCLUDED.city,
    address       = EXCLUDED.address,
    rating        = EXCLUDED.rating,
    reviews_count = EXCLUDED.reviews_count,
    site          = EXCLUDED.site,
    phone         = EXCLUDED.phone;
"""


def get_connection(
    host: str,
    port: int,
    dbname: str,
    user: str,
    password: str,
) -> psycopg2.extensions.connection:
    return psycopg2.connect(
        host=host,
        port=port,
        dbname=dbname,
        user=user,
        password=password,
    )


def load_json_files(data_dir: Path) -> list[dict]:
    files = sorted(data_dir.glob("page_*.json"))
    if not files:
        raise FileNotFoundError(f"No page_*.json files found in {data_dir}")

    companies: list[dict] = []
    seen_ids: set[str] = set()

    for path in files:
        with path.open(encoding="utf-8") as f:
            payload = json.load(f)

        items = payload.get("items", [])
        if not isinstance(items, list):
            raise ValueError(f"{path.name}: 'items' must be a list")

        for item in items:
            company_id = item.get("id")
            if not company_id:
                raise ValueError(f"{path.name}: company without 'id'")
            if company_id in seen_ids:
                continue
            seen_ids.add(company_id)
            companies.append(item)

    return companies


def rows_from_companies(companies: list[dict]) -> list[tuple]:
    rows = []
    for company in companies:
        rows.append(
            (
                company["id"],
                company["name"],
                company.get("category"),
                company.get("city"),
                company.get("address"),
                company.get("rating"),
                company.get("reviews_count") or 0,
                company.get("site"),
                company.get("phone"),
            )
        )
    return rows


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Load companies from JSON into PostgreSQL")
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=DEFAULT_DATA_DIR,
        help="Directory with page_*.json files",
    )
    parser.add_argument(
        "--table",
        default=DEFAULT_TABLE,
        help="Target table name (default: companies)",
    )
    parser.add_argument(
        "--host",
        default=os.getenv("PGHOST", "localhost"),
        help="PostgreSQL host (or PGHOST env var)",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=int(os.getenv("PGPORT", "5432")),
        help="PostgreSQL port (or PGPORT env var)",
    )
    parser.add_argument(
        "--dbname",
        default=os.getenv("PGDATABASE", "companies_db"),
        help="Database name (or PGDATABASE env var)",
    )
    parser.add_argument(
        "--user",
        default=os.getenv("PGUSER", "postgres"),
        help="Database user (or PGUSER env var)",
    )
    parser.add_argument(
        "--password",
        default=os.getenv("PGPASSWORD", "postgres"),
        help="Database password (or PGPASSWORD env var)",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    companies = load_json_files(args.data_dir)
    rows = rows_from_companies(companies)

    insert_sql = INSERT_SQL.replace("companies", args.table)
    create_sql = CREATE_TABLE_SQL.replace("companies", args.table)

    with get_connection(
        host=args.host,
        port=args.port,
        dbname=args.dbname,
        user=args.user,
        password=args.password,
    ) as conn:
        with conn.cursor() as cur:
            cur.execute(create_sql)
            execute_values(cur, insert_sql, rows, page_size=500)
        conn.commit()

    print(f"Loaded {len(rows)} companies from {args.data_dir} into table '{args.table}'")


if __name__ == "__main__":
    main()
