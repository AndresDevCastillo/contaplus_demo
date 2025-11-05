import socket
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker


def _resolve_database_url() -> str:
    candidates = [
        ("mysql", "mysql+pymysql://user:user123@mysql:3306/testdb"),
        ("127.0.0.1", "mysql+pymysql://user:user123@127.0.0.1:3306/testdb"),
        ("localhost", "mysql+pymysql://user:user123@localhost:3306/testdb"),
    ]
    for host, url in candidates:
        try:
            socket.gethostbyname(host)
            return url
        except socket.gaierror:
            continue
    return candidates[0][1]


DATABASE_URL = _resolve_database_url()

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# Dependencia para obtener la sesión
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
