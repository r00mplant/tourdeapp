from sqlalchemy import Column, Integer, String, ForeignKey, Enum
from database import Base

class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True)
    line_id = Column(Integer, ForeignKey("lines.id"), index=True, nullable=False)
    direction = Column(String, Enum("inbound", "outbound", name="direction_enum"), index=True, nullable=False)