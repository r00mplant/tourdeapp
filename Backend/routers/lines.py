from fastapi import APIRouter, Depends, HTTPException, status
import fastapi
from models import Route
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from schemes.errors import ErrorResponse
from schemes.lines import LineResponse, LineListResponse, CreateLineRequest, RouteStopResponse, lineRouteResponse, LineBaseResponse
from sqlalchemy.orm import Session
from database import get_db
from models import Line
from models.relationships import route_stop_association
from routers.stops import require_admin
import os

ADMIN_KEY = os.getenv("ADMIN_KEY", "Kyqc49jIM+5+D0Sed8ZQ671gxkd7W/bBTWjDtZ0Zrgk=")

router = APIRouter(
    prefix="/api/v1/lines",
    tags=["lines"]
)

security = HTTPBearer(auto_error=False)

@router.get("", response_model=list[LineBaseResponse])
def get_lines(response : fastapi.Response, db: Session = Depends(get_db)):

    
    query = db.query(Line)

    if query.count() == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No lines found")

    response.status_code = status.HTTP_200_OK
    return query.all()

@router.get("/{line_id}", response_model=LineResponse)
def get_line(line_id: int, response : fastapi.Response, db: Session = Depends(get_db)):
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
        color=line.color,
        routes=[lineRouteResponse(id=r.id, direction=r.direction) for r in routes]
    )

@router.post("", response_model=LineBaseResponse | ErrorResponse)
def create_line(line: CreateLineRequest, response : fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
    
    line_data = line.model_dump()
    new_line = Line(**line_data)

    query = db.query(Line).filter(Line.number == new_line.number)
    if query.count() > 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Line with this number already exists")

    query = db.query(Line).filter(Line.color == new_line.color)
    if query.count() > 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Line with this color already exists")

    try:
        db.add(new_line)
        db.commit()
        db.refresh(new_line)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")
  
    response.status_code = status.HTTP_201_CREATED
    return LineBaseResponse(
        id=new_line.id,
        number=new_line.number,
        name=new_line.name,
        type=new_line.type,
        color=new_line.color,
    )

@router.put("/{line_id}", response_model=LineBaseResponse | ErrorResponse)
def update_line(line_id: int, line: CreateLineRequest, response : fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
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
    line = query.first()
    return LineBaseResponse(
        id=line.id,
        number=line.number,
        name=line.name,
        type=line.type,
        color=line.color
    )

@router.delete("/{line_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_line(line_id: int, response : fastapi.Response, db: Session = Depends(get_db), admin: bool = Depends(require_admin)):
    query = db.query(Line).filter(Line.id == line_id)

    if query.count() == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Line not found")

    query2 = db.query(Route).filter(Route.line_id == line_id).all()
    if query2 != []:
        try:
            for route in query2:
                db.delete(route)
            db.commit()
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")

    try:
        line_to_delete = query.first()
        query.delete()
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")

    response.status_code = status.HTTP_204_NO_CONTENT
    return None

@router.get("/routes/{route_id}", response_model=list[RouteStopResponse] | ErrorResponse)
def get_route(route_id: int, response: fastapi.Response, db: Session = Depends(get_db)):
    route = db.query(Route).filter(Route.id == route_id).first()

    if not route:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Route not found")

    rows = (
        db.query(
            route_stop_association.c.id,
            route_stop_association.c.stop_id,
            route_stop_association.c.position,
        )
        .filter(route_stop_association.c.route_id == route_id)
        .order_by(route_stop_association.c.position)
        .all()
    )

    return [
        RouteStopResponse(Stop_id=row.stop_id, position=row.position)
        for row in rows
    ]