from pydantic import BaseModel, ConfigDict
from datetime import datetime


# ----- Productos -----
class ProductoBase(BaseModel):
    nombre: str
    precio: float
    cantidad: int


class ProductoCreate(ProductoBase):
    pass


class ProductoOut(ProductoBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


# ----- Ventas -----
class VentaBase(BaseModel):
    producto_id: int
    cantidad: int
    precio_venta: float


class VentaCreate(VentaBase):
    pass


class VentaOut(VentaBase):
    id: int
    fecha: datetime

    model_config = ConfigDict(from_attributes=True)
