from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routes import productos, ventas, reportes

app = FastAPI(title="ContaPlus Local", version="1.0")

# Configuración CORS para Live Server
origins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Crear las tablas automáticamente
Base.metadata.create_all(bind=engine)

# Incluir rutas
app.include_router(productos.router)
app.include_router(ventas.router)
app.include_router(reportes.router)


@app.get("/")
def home():
    return {"mensaje": "Bienvenido a ContaPlus Local API 🚀"}
