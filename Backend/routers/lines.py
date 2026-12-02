from fastapi import APIRouter, Depends, HTTPException, status
import fastapi
from models import Route
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from schemes.errors import ErrorResponse
from schemes.lines import LineResponse, LineListResponse, CreateLineRequest, lineRouteResponse
from sqlalchemy.orm import Session
from database import get_db
from models import Line
from routers.stops import require_admin
import os

ADMIN_KEY = os.getenv("ADMIN_KEY", "Kyqc49jIM+5+D0Sed8ZQ671gxkd7W/bBTWjDtZ0Zrgk=")

router = APIRouter(
    prefix="/api/v1/lines",
    tags=["lines"]
)

security = HTTPBearer(auto_error=False)

@router.get("", response_model=list[LineResponse])
def get_lines(response = fastapi.Response, db: Session = Depends(get_db)):

    
    query = db.query(Line)

    if query.count() == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No lines found")

    response.status_code = status.HTTP_200_OK
    return query.all()

@router.get("/{line_id}", response_model=LineResponse)
def get_line(line_id: int, response = fastapi.Response, db: Session = Depends(get_db)):
    line = db.query(Line).filter(Line.id == line_id).first()

    if line is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Line not found")

    routes = db.query(Route).filter(Route.line_id == line_id).all()

    response.status_code = status.HTTP_200_OK
    return LineResponse(
        id=line.id,
        number=line.number,
        name=line.name,
        type=line.type,
        colour=line.colour,
        routes=[lineRouteResponse(id=r.id, direction=r.direction) for r in routes]
    )

@router.post("", response_model=LineResponse | ErrorResponse)
def create_line(line: CreateLineRequest, response = fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
    
    line_data = line.model_dump()
    new_line = Line(**line_data)

    try:
        db.add(new_line)
        db.commit()
        db.refresh(new_line)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")
  
    response.status_code = status.HTTP_201_CREATED
    return new_line

@router.put("/{line_id}", response_model=LineResponse | ErrorResponse)
def update_line(line_id: int, line: CreateLineRequest, response = fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
    query = db.query(Line).filter(Line.id == line_id)

    if query.count() == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Line not found")

    line_data = line.model_dump()
    try:
        query.update(line_data)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")

    response.status_code = status.HTTP_200_OK
    return query.first()

@router.delete("/{line_id}", response_model=LineResponse | ErrorResponse)
def delete_line(line_id: int, response = fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
    query = db.query(Line).filter(Line.id == line_id)

    if query.count() == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Line not found")

    try:
        line_to_delete = query.first()
        query.delete()
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")

    response.status_code = status.HTTP_200_OK
    return line_to_delete