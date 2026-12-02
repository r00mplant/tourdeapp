from sqlalchemy import Table, Column, Integer, ForeignKey
from database import Base

route_stop_association = Table(
    "route_stop_association",
    Base.metadata,
    Column("id", Integer, primary_key=True, index=True),
    Column("route_id", Integer, ForeignKey("routes.id")),
    Column("stop_id", Integer, ForeignKey("stops.id")),
    Column("position", Integer)
)
