from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from .. import models
from ..database import get_db

router = APIRouter(prefix="/reportes", tags=["Reportes"])


@router.get("/resumen")
def resumen(db: Session = Depends(get_db)):
    total_ventas = db.query(func.sum(models.Venta.precio_venta * models.Venta.cantidad)).scalar() or 0
    total_ganancias = total_ventas * 0.25  # ejemplo: margen 25%
    return {
        "ventas_totales": total_ventas,
        "ganancias_totales": total_ganancias,
    }
