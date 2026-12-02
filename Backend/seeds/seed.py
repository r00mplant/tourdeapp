import csv
from pathlib import Path
from sqlalchemy.orm import Session
from database import engine
from models import Team, Stop, Line, Route

csv_path = Path(__file__).parent / "stops.csv"

def seed_stops(db: Session = Session(bind=engine)):
    if not db.query(Stop).first():
        with open(csv_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            stops = []
            for row in reader:
                stop = Stop(
                    name=row["name"],
                    image_url=row["image_url"],
                    is_transfer=row["is_transfer"].lower() == "true",
                    x=float(row["x"]),
                    y=float(row["y"]),
                    wheelchair_accessible=row["wheelchair_accessible"].lower() == "true",
                    has_shelter=row["has_shelter"].lower() == "true",
                    has_bench=row["has_bench"].lower() == "true",
                    has_ticket_machine=row["has_ticket_machine"].lower() == "true",
                    has_display=row["has_display"].lower() == "true",
                )
                stops.append(stop)
            db.add_all(stops)
            db.commit()

def seed_lines(db: Session = Session(bind=engine)):
    if not db.query(Line).first():
        csv_path = Path(__file__).parent / "lines.csv"
        with open(csv_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            lines = []
            for row in reader:
                line = Line(
                    number=row["number"],
                    name=row["name"],
                    type=row["type"],
                    colour=row["colour"],
                )
                lines.append(line)
            db.add_all(lines)
            db.commit()

def seed_routes(db: Session = Session(bind=engine)):
    if not db.query(Route).first():
        csv_path = Path(__file__).parent / "routes.csv"
        with open(csv_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            routes = []
            for row in reader:
                route = Route(
                    line_id=int(row["line_id"]),
                    direction=row["direction"],
                )
                routes.append(route)
            db.add_all(routes)
            db.commit()

def seed_stops_and_routes(db: Session = Session(bind=engine)):
    if not db.query(Stop).first() or not db.query(Route).first():
        csv_path = Path(__file__).parent / "stops_and_routes.csv"
        with open(csv_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            stops_and_routes = []
            for row in reader:
                stops_and_routes.append({
                    "route_id": int(row["route_id"]),
                    "stop_id": int(row["stop_id"]),
                    "position": int(row["position"]),
                })
            for sar in stops_and_routes:
                db.execute(
                    "INSERT INTO stops_routes (route_id, stop_id, position) VALUES (:route_id, :stop_id, :position)",
                    sar
                )
            db.commit()