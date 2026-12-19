import { useNavigate, useNavigationType, useParams } from "react-router-dom";
import './Lines';
import './LineDetail.css'
import { useEffect, useState, type ReactNode } from "react";
import { Button, GlassCard, Skeleton, Card } from "@glinui/ui";
import { ArrowRightIcon, ArrowLeftIcon } from "@phosphor-icons/react";

type Line ={
    id: number;
    number: string;
    name: string;
    type: string;
    color: string;
    routes: Route[];
};

type Route ={
    id: number;
    direction: "outbound" | "inbound";
};

type RouteStop = {
    Stop_id: number;
    position: number;
};

type Stop = {
    id: number;
    name: string;
};

type Props = {
    routeId: number;
};



function LineDetail() {
    const { line_id } = useParams<{ line_id: string}> ();
    const lineid = Number(line_id);

    const [detailledLine, setDetailledLine] = useState<Line | null>(null);
    const [selectedRouteId, setSelectedRouteId] = useState<number |null>(null);
    const [stops, setStops] = useState<Stop[]>([]);

    const [serverError, setServerError] = useState<string | null>(null);
    const [loadingLine, setLoadingLine] = useState(true);
    const [loadingStops, setLoadingStops] = useState(false);
    const [maxPosStops, setMaxPosStops] = useState<Stop | null>(null);
    const [firstStop, setFirstStop] = useState<string> ("");
    const [lastStop, setLastStop] = useState<string> ("");


    const navigateTo = useNavigate()

    

    useEffect(() => {
        let cancelled = false;

        async function getLineById() {
            try {

                setLoadingLine(true);
                setServerError(null);
                setDetailledLine(null);
                setSelectedRouteId(null);
                setStops([]);

                const responseToLine = await fetch(`/api/v1/lines/${lineid}`)

                if (!responseToLine.ok) {
                    if (responseToLine.status === 404) {
                        
                        setServerError("The requested Line was not found");
                        throw new Error("the requested line was not found");
                    } else {
                        
                        setServerError(`Server Error: ${responseToLine.status} . Try again later.`)
                        throw new Error(`Server Error: ${responseToLine.status}`)
                    }
                }

                const lineById : Line = await responseToLine.json()

                if (cancelled) return;

                console.log(lineById)
                setDetailledLine(lineById)

                if (lineById.routes.length > 0) {
                    setSelectedRouteId(lineById.routes[0].id);
                }

            } catch (error) {
                if (cancelled) return;

                if (error instanceof TypeError) {
                    setServerError("API not reachable")
                    console.error(error)
                } else if (error instanceof Error) {
                    setServerError(error.message)
                    console.error(" error is not instance of TypeError: ", error)
                } else {
                    setServerError("unknown error occured")
                    console.error("unknown error: ", error)
                }
            } finally {
                if (!cancelled) {
                    setLoadingLine(false);
                }
            }
        }

        getLineById();

        return () => {
            cancelled = true;
        };
    }, [lineid, line_id]) ;

    useEffect(() => {
        let cancelled = false;

        async function getRouteStops() {
            if (selectedRouteId === null) {
                setStops([]);
                return
            }

            try {
                setLoadingStops(true);
                setServerError(null);
                setStops([])

                const responseToRoute = await fetch(`/api/v1/lines/routes/${selectedRouteId}`);

                if (!responseToRoute.ok) {
                    console.error(`Route could not be loaded: ${responseToRoute.status}`)
                    throw new Error(`Route could not be loaded: ${responseToRoute.status}`);
                }

                const routeData: RouteStop[] = await responseToRoute.json();
                const sortedRoute = [...routeData].sort(
                    (a, b) => a.position - b.position
                );

                const stopData = await Promise.all(
                    sortedRoute.map(async (routeStop) => {
                        const responseToStop = await fetch(`/api/v1/stops/${routeStop.Stop_id}`);

                        if (!responseToStop.ok) {
                            throw new Error(`Stop ${routeStop.Stop_id} could not be loaded`);
                        }
                        const stop: Stop = await responseToStop.json();

                        return stop;

                    })
                )

                if (!cancelled) {
                    setStops(stopData)
                }
                
            } catch (error) {
                if (cancelled) return

                if (error instanceof TypeError) {
                    setServerError("Api not reachable")
                } else if (error instanceof Error) {
                    setServerError(error.message);
                } else {
                    setServerError("Unknown error occurred");
                }

            } finally {
                if (!cancelled) {
                    setLoadingStops(false);
            }
            
        } 
    }

    getRouteStops();

    return () => {
        cancelled = true;
    }; 

}, [selectedRouteId]);





const selectedRoute = detailledLine?.routes.find(
    (route) => route.id === selectedRouteId
);

useEffect(() => {
    if (!stops?.length) return;

    setFirstStop(stops[0].name);
    setLastStop(stops[stops.length - 1 ].name)
    
}, [stops, selectedRoute?.direction]);
    
    return (
        <div className="line-detail">
            {
                loadingLine 
                ? (
                    <div
                    className="loading-cover"
                    >
                        <p className="mt-10">Loading Line...</p>

                        <Card
                        className="loading-Card"
                        aria-busy="true"
                        aria-label="Loading post"
                        >
                            <Skeleton className="loading-container" /> 
                            <Skeleton className="loading-container" /> 

                        </Card>

                        <Card
                        className="loading-Card"
                        aria-busy="true"
                        aria-label="Loading post"
                        >
                            <Skeleton className="loading-container" />

                        </Card>
                    </div>
                
                )
                : serverError && !detailledLine 
                    ? <p>{serverError}</p>
                : detailledLine ? (
                    <>
                    <GlassCard className="lines-head ">
                        <div className="line-number"
                        style={{backgroundColor: detailledLine.color}}
                        >
                            Line Number {detailledLine.number}
                        </div>
                        <div>
                            <h2>{detailledLine.name}</h2>
                            <p>Type: {detailledLine.type}</p>
                        </div>
                    </GlassCard>

                    <section className="direction-section">
                        <h3>Direction</h3>
                        <div className="direction-buttons">
                            {detailledLine.routes.map((route) => (
                            <Button
                            key={route.id}
                            variant="liquid"
                            className={
                                selectedRouteId === route.id
                                ? "direction-button active"
                                : "direction-button"
                            }
                            onClick={() => {
                                setSelectedRouteId(route.id)
                            }}
                            >
                                {
                                    route.direction === "outbound"
                                    ? "Outbound"
                                    : "Inbound"
                                }
                            </Button>
                        ))}

                        </div>
                    </section>

                    <section className="stops-section">
                        <h3>Stops</h3>

                        {
                            selectedRoute && (
                                <div>
                                    <p>
                                        Current direction: {" "}
                                    {
                                        selectedRoute.direction === "outbound"
                                        ? "Outbound" 
                                        : "Inbound"
                                    }

                                    </p>

                                        <p
                                    className="flex items-center justify-center gap-2"
                                    >
                                        <span
                                    className="font-bold"
                                    >
                                        {firstStop}
                                    </span>

                                    <span>
                                        <ArrowRightIcon weight="bold" />
                                    </span>

                                    <span
                                    className="font-bold"
                                    >
                                        {lastStop}
                                    </span>

                                    </p>

                                    
                                    
                                    

                                </div> 
                            )
                        }

                        {
                            loadingStops 
                            ? ( 
                            <div 
                            className="loading-cover"
                            >
                                <p
                                className="p-5"
                                > Loading Stops...</p>

                                <Card
                                className="loading-Card mx-auto w-auto h-auto"
                                >
                                    <Skeleton className="loading-Stop" />
                                    <Skeleton className="loading-Stop" />
                                    <Skeleton className="loading-Stop" />
                                    <Skeleton className="loading-Stop" />
                                    <Skeleton className="loading-Stop" />

                                </Card>
                            </div>
                            
                            )
                            : serverError 
                                ? (<p>{serverError}</p>)
                                : stops.length === 0 
                                    ? ( <p>No stops on this route </p>)
                                    : (
                                        <ol className="line-stops"
                                        style={{
                                            "--line-color" : detailledLine.color
                                        } as React.CSSProperties }>

                                            {stops.map((stop, stopNmbr) => (
                                                <li key={stop.id} className="line-stop">
                                                    <span className="line-stopMarker" />
                                                        
                                                    <div className="stop-item">
                                                        <span className="stop-position">
                                                            {stopNmbr + 1}
                                                        </span>
                                                        <span className="stop-name">
                                                            {stop.name}
                                                        </span>  
                                                        <div 
                                                        className="flex object-right">
                                                        <Button
                                                            variant="glass"
                                                            className="stop-link"
                                                            onClick={() => {
                                                            navigateTo(`/stops/${stop.id}`);
                                                            }}
                                                            >
                                                        <span className="stop-name">
                                                            {stop.name}
                                                        </span>

                                                        <span>
                                                            <ArrowRightIcon weight="bold" />
                                                        </span>
                                                    </Button>
                                                            
                                                    </div>                                                 

                                                    

                                                    </div>
                                                    
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                    </section>

                    </>
                ) 
                : (<p> Line not found.</p>)}

                <Button
                variant="matte"
                onClick={() => navigateTo("/lines")}
                className="back-button-LineDetail"
                >
                    <span>
                        <ArrowLeftIcon weight="bold" />
                    </span>

                    <span className="back-button-Text">
                        Back to lines
                    </span>
                    
                </Button>

        </div>
    )
}

export default LineDetail