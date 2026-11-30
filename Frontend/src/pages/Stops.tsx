import { cloneElement, useEffect, useState } from "react"
import "./Stops.css"
import { useNavigate } from "react-router-dom";
//import {FormControl, InputLabel, Select, MenuItem, TextField} from "@mui/material"
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Select, Input } from "@glinui/ui";
import { Field, FieldControl, FieldDescription, FieldLabel } from "../components/ui/field"
//import {} from "@glinui/ui"
import { ArrowRightIcon } from "@phosphor-icons/react"

function Stops() {

    class Stop {
        id: number;
        name: string;
        wheelchair_accessible: boolean
        has_shelter: boolean
        has_ticket_machine: boolean
        image_url?: string

        constructor (
            id:number,
            name: string,
            wheelchair_accessible: boolean,
            has_shelter: boolean,
            has_ticket_machine: boolean,
            image_url?: string

        ) {
            this.id = id;
            this.name = name;
           
            this.wheelchair_accessible = wheelchair_accessible;
            this.has_shelter = has_shelter;
            this.has_ticket_machine = has_ticket_machine;
            this.image_url = image_url        
        }
    }

    const [stops, setStops] = useState<Stop[]>([]);

        async function listStops() {
        let stopId : number = 1

        const responseToNumOfStops = await fetch("./api/v1/stops")
        const numStops = await responseToNumOfStops.json()

        stopId = numStops.length

        const newStops: Stop[] = [];

        for(let i = 0; i < stopId; i++) {
            const newStop = new Stop (
                numStops[i].id,
                numStops[i].name,
                numStops[i].wheelchair_accessible,
                numStops[i].has_shelter,
                numStops[i].has_ticket_machine,
                numStops[i].image_url,
            );

            newStops.push(newStop);
            
        }

        console.log("Erstellte Stops: ", newStops)


        setStops(newStops);

        
        
    }

    useEffect(() => {
        listStops()
    }, []);

    

      

    const [searchStopName, setSearchStopName] = useState("")
    const [has_shelter , setHasShelter] = useState<boolean | undefined>(undefined)
    const [ticket_machine_available, setTicketmachineAvailable] = useState<boolean | undefined> (undefined)
    const [wheelchair_accessible, setWheelchairAccessible ] = useState<boolean | undefined> (undefined)
    const [searchE, setSearchE] = useState<boolean> (false)
    const [searchError, setSearchError] = useState<string | null>(null)


    const searchStops = async () => {
        const params = new URLSearchParams();
        params.append("name" , searchStopName);

        if (has_shelter !== undefined) {
            params.append("has_shelter", String(has_shelter))
        }

        if (ticket_machine_available !== undefined) {
            params.append("ticket_machine_available", String(ticket_machine_available))
        }

        if (wheelchair_accessible !== undefined) {
            params.append("wheelchair_accessible", String(wheelchair_accessible))
        }

        const responseToStopSearch = await fetch(
            `/api/v1/stops?${params.toString()}`
        );

        console.log("geschickter Befehlsteil: ", params.toString())

        if (responseToStopSearch.status === 404) {
            setSearchError("No stops match this filter")
            setSearchE(true)
        }

        if (!responseToStopSearch.ok) {
            setSearchError(String(responseToStopSearch.status))
            console.error("Server Error: ", searchError)
        }


        const searchedStops = await responseToStopSearch.json();  

        let stopId: number
        stopId = searchedStops.length 

        const newSearchedStops: Stop[] = [];

        for(let i = 0; i < stopId; i++) {
            const newStop = new Stop (
                searchedStops[i].id,
                searchedStops[i].name,
                searchedStops[i].wheelchair_accessible,
                searchedStops[i].has_shelter,
                searchedStops[i].has_ticket_machine,
                searchedStops[i].image_url,
            );

            newSearchedStops.push(newStop);
            
        }

        console.log("Erstellte gesuchte Stops: ", newSearchedStops)


        setStops(newSearchedStops);


    }

    function clearSearch() {
        setSearchStopName("")
        setHasShelter(undefined)
        setTicketmachineAvailable(undefined)
        setWheelchairAccessible(undefined)
        
        listStops()
        
    }

    const navigateTo = useNavigate()

    return (
        <>
        <div>
            <h1>
                Stops: 
            </h1>

            <div>
                <Card
                variant="glass"
                className="max-w-full items-center"
                >
                    <CardHeader>
                        <CardTitle> Search </CardTitle>
                        <CardDescription> Search for Stops </CardDescription>
                    </CardHeader>

                    <CardContent className="divide-y divide-border/50">

                        <Field orientation="responsive" className="py-3.5 first:pt-0">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel> 
                                    Search Bar
                                </FieldLabel>
                                <FieldDescription> 
                                    Search for a stop 
                                </FieldDescription>
                            </div>
                            <FieldControl>
                                <div
                                className="grid gap-3"
                                >
                                <Input 
                                    value={searchStopName}
                                    variant="liquid"
                                    onChange={(event) => setSearchStopName(event.target.value)}
                                />
                                </div>                                
                            </FieldControl>
                        </Field>
                        <Field orientation="responsive" className="py-3.5 first:pt-0">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel> 
                                    Shelter
                                </FieldLabel>

                                <FieldDescription> 
                                    Whether the stop has a shelter
                                </FieldDescription>
                            </div>
                            <FieldControl>
                                <Select
                                variant="frosted"
                                className="md:w-36"
                                value={has_shelter?.toString() ?? ""}
                                onChange={(event) => {
                                    setHasShelter(
                                        event.target.value === "true"
                                        ? true
                                        : event.target.value === "false"
                                            ?false
                                            : undefined
                                    );
                                }}
                                options={[
                                    {value: "", label: "---"},
                                    {value: "true", label: "available"},
                                    {value: "false", label: "not available"}
                                ]}

                                />
                            </FieldControl>

                        </Field>

                        <Field orientation="responsive" className="py-3.5 first:pt-0">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel> 
                                    Ticket machine
                                </FieldLabel>

                                <FieldDescription> 
                                    Whether a ticket machine is available 
                                </FieldDescription>
                            </div>
                            <FieldControl>
                                <Select
                                variant="frosted"
                                className="md:w-36"
                                value={ticket_machine_available?.toString() ?? ""}
                                onChange={(event) => {
                                    setTicketmachineAvailable(
                                        event.target.value === "true"
                                        ? true
                                        : event.target.value === "false"
                                            ?false
                                            : undefined
                                    );
                                }}
                                options={[
                                    {value: "", label: "---"},
                                    {value: "true", label: "available"},
                                    {value: "false", label: "not available"}
                                ]}

                                />
                            </FieldControl>

                        </Field>

                        <Field orientation="responsive" className="py-3.5 first:pt-0">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel> 
                                    Accessible with wheelchair
                                </FieldLabel>

                                <FieldDescription> 
                                    Whether the stop is accessible with a wheelchair 
                                </FieldDescription>
                            </div>
                            <FieldControl>
                                <Select
                                variant="frosted"
                                className="md:w-36"
                                value={wheelchair_accessible?.toString() ?? ""}
                                onChange={(event) => {
                                    setWheelchairAccessible(
                                        event.target.value === "true"
                                        ? true
                                        : event.target.value === "false"
                                            ?false
                                            : undefined
                                    );
                                }}
                                options={[
                                    {value: "", label: "---"},
                                    {value: "true", label: "available"},
                                    {value: "false", label: "not available"}
                                ]}

                                />
                            </FieldControl>

                        </Field>

                        <Field orientation="responsive" className="py-3">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel>
                                    Apply search
                                </FieldLabel>
                                <FieldDescription></FieldDescription>
                            </div>
                            <FieldControl>
                                <Button
                                variant="outline"
                                className="inline-flex items-center gap-2"
                                onClick={() => (
                                    searchStops()
                                )}
                                >
                                    Apply
                                    <ArrowRightIcon weight="bold" />
                                </Button>
                            </FieldControl>
                        </Field>
                        <Field orientation="responsive" className="py-3">
                            <div className="fieldLabelDescriptionContainer">
                                <FieldLabel>
                                    Clear search
                                </FieldLabel>
                                <FieldDescription></FieldDescription>
                            </div>
                            <FieldControl>
                                <Button
                                variant="outline"
                                className="inline-flex items-center gap-2"
                                onClick={() => (
                                    clearSearch()
                                )}
                                >
                                    Clear
                                    <ArrowRightIcon weight="bold" />
                                </Button>
                            </FieldControl>
                        </Field>
                    </CardContent>
                </Card>
            </div>

            {
                /*
            
            <div className="max-w-full">   
                <TextField 
                    label="Search for Stops"
                    value={searchStopName}
                    variant="outlined"
                    id="outlined-basics"
                    onChange={(event) => setSearchStopName(event.target.value)} 
                />
                <div>
                    <Button
                    className="searchButton"
                    variant="glass"
                    onClick={() => (
                    searchStops()
                    )}
                    >
                        Search

                    </Button>
                </div>
                
                <div>
                    <Button
                    variant="ghost"
                    className="searchButton"
                        onClick={() => (
                        clearSearch()
                    )}
                    >
                        clear Search

                    </Button>
                </div>
                

                
            
            <div className="selection_field">
                <FormControl>
                    <InputLabel> Shelter </InputLabel>

                    <Select 
                    value={has_shelter === undefined
                        ? ""
                        : String(has_shelter)
                    }
                    label="Has shelter"
                    onChange={(event) => {
                        const value = event.target.value;

                        setHasShelter(
                            value === ""
                            ? undefined
                            : value === "true"
                        );
                    }}
                    >
                        <MenuItem value=""> -- </MenuItem> 
                        <MenuItem value="true"> available </MenuItem>
                        <MenuItem value="false"> not available </MenuItem>
                    </Select>



                </FormControl>
             
                <FormControl>
                    <InputLabel> Wheelchair </InputLabel>

                    <Select 
                    value={wheelchair_accessible === undefined
                        ? ""
                        : String(wheelchair_accessible)
                    }
                    label="Has Shelter"
                    onChange={(event) => {
                        const value = event.target.value;

                        setWheelchairAccessible(
                            value === ""
                            ? undefined
                            : value === "true"
                        );
                    }}
                    >
                        <MenuItem value=""> -- </MenuItem> 
                        <MenuItem value="true"> accessible </MenuItem>
                        <MenuItem value="false"> not accessible </MenuItem>
                    </Select>



                </FormControl>
            
                <FormControl>
                    <InputLabel> Ticket machine </InputLabel>

                    <Select 
                    value={ticket_machine_available === undefined
                        ? ""
                        : String(ticket_machine_available)
                    }
                    label="Has Shelter"
                    onChange={(event) => {
                        const value = event.target.value;

                        setTicketmachineAvailable(
                            value === ""
                            ? undefined
                            : value === "true"
                        );
                    }}
                    >
                        <MenuItem value=""> -- </MenuItem> 
                        <MenuItem value="true"> available </MenuItem>
                        <MenuItem value="false"> not available </MenuItem>
                    </Select>



                </FormControl>
            </div>
        </div> 
        */ }

        {
            stops.length === 0
            ?   ( searchE === true
                ? <p> The filter does not match the systems stops</p>
                : <p> This system holds no stops </p>
            )
            
                

            : stops.map((stop) => (
                <div key={stop.id}
                className={`flex grid-cols-1 md:grid-cols-2 items-center w-full `} /*${
                    stop.id % 2 === 0
                    ? "flex-row-reverse text-right"
                    : "flex-row text-left"
                }*/
                >
                    {
                        stop.image_url 
                        ? <div><img src={stop.image_url} className="scale-80 hover:cursor-pointer" onClick={() => (
                            navigateTo(`./${stop.id}`)
                        )}/></div>
                        :   <div> <p> no Image </p> </div>
                    } 

                    <div className="tg w-full">
                        <h2>
                            {stop.name}
                        </h2>
                        <div>
                            {
                                stop.wheelchair_accessible
                                ? <p>Accessible with wheelchair</p>
                                : <p>Not accessible with wheelchair</p>
                            }
                        </div>

                        <div>
                            {
                                stop.has_shelter
                                ? <p>Has a shelter</p>
                                : <p>Has no shelter</p>
                            }
                        </div>

                        <div>
                            {
                                stop.has_ticket_machine
                                ? <p>Ticket machine: available</p>
                                : <p>Ticket machine: not available</p>
                            }
                        </div>

                        <div className="p-10">
                            <Button 
                                variant="glass"
                                className="visitStopButton"   
                                onClick={() => (
                                    navigateTo(`./${stop.id}`)
                                )}
                            >
                                Visit the Stop!
                            </Button>
                        </div>
                    </div>    
                </div>
            ))
        }    
        
            
        

        </div>
        </>
    )
}

export default Stops