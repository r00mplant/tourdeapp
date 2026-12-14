import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import "./Stops"
import "./StopDetail.css"
import { Button } from "@glinui/ui";

type LineRoute = {
    id: number;
    direction: string;
};

type LineSummary = {
    id: number;
    number: string;
    name: string;
    color: string;
}

type Line = LineSummary & {
    routes: LineRoute[];
}

type RouteStop = {
    Stop_id: number;
    position: number;

}

type Stop = {
    id: number;
    name: string;
    wheelchair_accessible: boolean;
    has_shelter: boolean;
    has_ticket_machine: boolean;
    image_url?: string;

}


function StopDetail() {
    const { stop_id } = useParams<{ stop_id: string}>();
    const stopId = Number(stop_id)

    const [detailledStop, setDetailledStop] = useState<Stop | null>(null);
    const  [serverError, setServerError] = useState<string | null> (null)

    const [stopLines, setStopLines] = useState<Record<number, Line[]>>({});

    interface Stop {
        id: number;
        name: string;
        wheelchair_accessible: boolean;
        has_shelter: boolean;
        has_ticket_machine: boolean;
        image_url?: string;
    } 
        async function getStopByNumber() {
            try {
                const responseToStop = await fetch(`/api/v1/stops/${stopId}`)
                if (!responseToStop.ok) {
                    if (responseToStop.status === 404) {
                        throw new Error("The requested stop was not found")
                    }

                    throw new Error(`Server Error (${responseToStop.status}). Pleade try again later`)
                    
                }
                 
                const stopById : Stop = await responseToStop.json()
                console.log(stopById) 
                setDetailledStop(stopById)
            } catch (error) {
                if (error instanceof TypeError) {
                    setServerError("Api not reachable")
                    throw new Error("Api not reachable")
                } else if (error instanceof Error) {
                    setServerError(error.message)
                } else {
                    setServerError("unknown error occured")
                }

                throw error
                    
            }
        }

        async function loadStopLines() {
        try{
            const linesResponse = await fetch("/api/v1/lines")

            if (!linesResponse.ok) {
                console.error("could not load lines")
                throw new Error("Could not load lines")
            }

            const lines: LineSummary[] = await linesResponse.json();

            const detailedLines: Line[] = await Promise.all(
                lines.map(async (line) => {
                    const responseToLines = await fetch(`/api/v1/lines/${line.id}`)

                    if (!responseToLines.ok) {
                        throw new Error(`Could not load line ${line.id}`)
                    }

                    return await responseToLines.json()
                })
            )

            const routeResult = await Promise.all(
                detailedLines.flatMap((line) =>
                line.routes.map(async (route) => {
                    const responseToRoutes = await fetch(`/api/v1/lines/routes/${route.id}`)

                    if (!responseToRoutes.ok) {
                        throw new Error(`Could not load route ${route.id}`)
                    }

                    const routeStops: RouteStop[] = await responseToRoutes.json();

                    return {
                        line,
                        routeStops
                    }
                }))
            )

            const mapping: Record<number, Line[]> = {};

            for (const result of routeResult) {
                for (const routeStop of result.routeStops) {
                    const stopId = routeStop.Stop_id;

                    if (!mapping[stopId]) {
                        mapping[stopId] = []
                    }
                    const alreadyAssigned = mapping[stopId].some(
                        (line) => line.id === result.line.id
                    )

                    if (!alreadyAssigned) {
                        mapping[stopId].push(result.line)
                    }
                }
            }

            setStopLines(mapping)
        } catch (error) {
            console.error("Error loading stop line assignments: ", error )
        }
        
    }

    useEffect(() => {
        getStopByNumber()
        loadStopLines()

    },[stopId]);
    
    

    const navigateTo = useNavigate()


    

    return(
        <>
        <div>
            {
               detailledStop ? (
                <div>
                    <h2>
                        {detailledStop.name}
                    </h2>
                    {
                        detailledStop.image_url
                        ? <div><img src={detailledStop.image_url} className="h-80 block mx-auto" alt="" /></div>
                        : <div> <p>Stop has no image</p> </div>
                    }

                    <Button
                    variant="outline" 
                    onClick={() => (
                        navigateTo("/stops")
                    )}
                    className="p-2"
                    >
                        Back

                    </Button>
                    {
                        serverError !== null
                    
                        ? (<p> {serverError} </p> )                       
                    
                    : (<div>
                        <p>
                            At this stop is located
                        </p>
                        {
                            detailledStop.has_shelter
                            ? <p>A shelter</p>
                            : <p>No shelter</p>
                        }
                    
                        {
                            detailledStop.has_ticket_machine
                            ? <p>A ticket machine</p>
                            : <p>No ticket machine</p>
                        }

                        {
                            detailledStop.wheelchair_accessible
                            ? <p>And it is accessible with a wheelchair</p>
                            : <p>But it is not accessible with a wheelchair</p>
                        }
                        
                        <h3>Lines serving this Stop: </h3>
                        {
                            
                            
                                (stopLines[detailledStop.id] ?? []).map((line) => (
                                    <div
                                    className="stop-lineLinkButton"
                                    key={line.id}
                                    
                                    >
                                        <Button
                                        className="stop-lineLink"
                                        onClick={() => {
                                            navigateTo(`/lines/${line.id}`)
                                        }}
                                        style={{
                                        backgroundColor: line.color,
                                        color: "'ffffff"
                                    }}
                                        >
                                            {line.number}
                                        </Button>
                                    </div>

                                    

                                    
                                           
                                        
                                    
                                ))
                            }
                            
                    </div>)
                    }
                </div>
               )
               : <div> <p>Loading Stops...</p></div>  
               
            } 
            {
                serverError !== null && (
                    <p> {serverError} </p>
                )
            }
        </div>
        </>
    )
}

export default StopDetail