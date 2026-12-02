from sqlalchemy import Column, Integer, String, ForeignKey, Enum
from database import Base

class Line(Base):
    __tablename__ = "lines"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(String, index=True, nullable=False, unique=True)
    name = Column(String, index=True, nullable=False)
    type = Column(String, index=True, nullable=False)
    colour = Column(String, index=True, nullable=False, unique=True)

