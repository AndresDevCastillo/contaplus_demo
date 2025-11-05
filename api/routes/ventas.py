from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/ventas", tags=["Ventas"])


@router.get("/", response_model=list[schemas.VentaOut])
def obtener_ventas(db: Session = Depends(get_db)):
    return db.query(models.Venta).all()


@router.post("/", response_model=schemas.VentaOut)
def registrar_venta(venta: schemas.VentaCreate, db: Session = Depends(get_db)):
    producto = db.query(models.Producto).filter(models.Producto.id == venta.producto_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if producto.cantidad < venta.cantidad:
        raise HTTPException(status_code=400, detail="Cantidad insuficiente en inventario")

    producto.cantidad -= venta.cantidad
    nueva_venta = models.Venta(**venta.dict())
    db.add(nueva_venta)
    db.commit()
    db.refresh(nueva_venta)
    return nueva_venta
