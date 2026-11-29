from sqlalchemy import Table, Column, Integer, ForeignKey
from database import Base

line_stop_association = Table(
    "line_stop_association",
    Base.metadata,
    Column("id", Integer, primary_key=True, index=True),
    Column("route_id", Integer, ForeignKey("routes.id")),
    Column("stop_id", Integer, ForeignKey("stops.id")),
    Column("position", Integer)
)

line_route_association = Table(
    "line_route_association",
    Base.metadata,
    Column("id", Integer, primary_key=True, index=True),
    Column("line_id", Integer, ForeignKey("lines.id")),
    Column("route_id", Integer, ForeignKey("routes.id"))
)