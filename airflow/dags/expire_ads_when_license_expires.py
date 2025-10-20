from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.python import PythonOperator
import os, psycopg2


def expire_ads():
    conn = psycopg2.connect(os.environ["DATABASE_URL"])
    cur = conn.cursor()
    # Unpublish listings whose ad license expired
    cur.execute(
        """
        UPDATE "Listing" l
        SET status = 'UNPUBLISHED'
        FROM "AdLicense" a
        WHERE l."adLicenseId" = a.id
          AND a."expiresAt" < now()
          AND l.status = 'ACTIVE';
    """
    )
    conn.commit()
    cur.close()
    conn.close()


with DAG(
    dag_id="expire_ads_when_license_expires",
    start_date=datetime(2025, 10, 1),
    schedule_interval="0 3 * * *",  # daily at 03:00
    catchup=False,
    default_args={"retries": 1, "retry_delay": timedelta(minutes=5)},
) as dag:
    PythonOperator(task_id="expire_ads", python_callable=expire_ads)
