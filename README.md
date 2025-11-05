# ContaPlus Local API

Backend básico construido con FastAPI y SQLAlchemy para gestionar productos, ventas y reportes de la aplicación ContaPlus Local.

## Configuración rápida

1. Crear un archivo `.env` en la raíz del proyecto (o en la carpeta `api/`) con la variable `DATABASE_URL`, por ejemplo:
   ```
   DATABASE_URL="mysql+pymysql://root:password@localhost/contaplus_db"
   ```
2. Instalar dependencias:
   ```
   pip install -r requirements.txt
   ```
3. Levantar el servidor de desarrollo:
   ```
   uvicorn api.main:app --reload
   ```

Las tablas se generan automáticamente al iniciar la aplicación si el usuario configurado en la base de datos tiene permisos de creación.
