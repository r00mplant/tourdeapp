from pydantic import BaseModel, ConfigDict

class lineRouteResponse(BaseModel):
    id: int
    direction: str

class LineBaseResponse(BaseModel):
    id: int
    number: str
    name: str
    type: str
    color: str
    model_config = {"from_attributes": True}

class LineResponse(LineBaseResponse):
    routes: list[lineRouteResponse]
    model_config = {"from_attributes": True}


class LineListResponse(BaseModel):
    lines: list[LineResponse]
    model_config = {"from_attributes": True}

class CreateLineRequest(BaseModel):
    number: str
    name: str
    type: str
    color: str

    model_config = {"from_attributes": True}
    model_config = ConfigDict(extra="forbid")

class RouteStopResponse(BaseModel):
    Stop_id: int
    position: int
    model_config = {"from_attributes": True}
    model_config = ConfigDict(extra="forbid")
    