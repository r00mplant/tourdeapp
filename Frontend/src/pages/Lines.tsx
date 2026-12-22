import { GlassCard } from "@glinui/ui";
import { svgIconClasses, useScrollTrigger } from "@mui/material";
import { useEffect, useState, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import "./Lines.css"

function Lines() {

    class Line {
        id: number;
        number: string;
        name: string;
        type: string;
        color: string;
        //detail?: string;

        constructor (
            id: number,
            number: string,
            name: string,
            type: string,
            color: string,
            //detail?: string;
        ) {
            this.id = id;
            this.number = number;
            this.name = name;
            this.type = type;
            this.color = color;
            //this.detail = deatil;
        }

    }

    const [lines, setLines] = useState<Line[]>([]);

    async function listLines() {
        let lineId: number;
        
        const responseToLines = await fetch("./api/v1/lines")
        const numLines = await responseToLines.json()
        lineId = numLines.length

        console.log("fetch: ", responseToLines)
        console.log("response: ", numLines)
        console.log("Anzahl erstellter Lines: ", lineId)

        const newLines: Line[] = [];

        for(let i=0; i< lineId; i++) {
            const newLine = new Line (
                numLines[i].id,
                numLines[i].number,
                numLines[i].name,
                numLines[i].type,
                numLines[i].color
            );

            newLines.push(newLine);
        }

        console.log("erstelle Lines; ", newLines)

        setLines(newLines);

    }

    useEffect(() => {
        listLines()
    }, []);

    const navigateTo = useNavigate()

    return (
        <>
        <div className="lines">
            <h1>
                Lines on the Thing Differrent Academy Campus
            </h1>
            <div
            className="listed-Lines"
            >
                {
                    lines.map((line) => (
                        <GlassCard 
                        key={line.id}
                        className="gap-y-2 hover:cursor-pointer"
                        onClick={() => (
                            navigateTo(`/lines/${line.id}`)
                        )}
                        style={{
                            "--line-color" : line.color
                        } as React.CSSProperties }
                        >
                            <div
                            className="grid grid-cols-1 md:grid-cols-2 items-center w-full">
                            <div className="items-start text-center">
                                <h2 className="font-bold">
                                    {line.name}
                                </h2>
                                <span
                                className="line-Number"
                                > 
                                    {line.number}
                                </span>
                                <br />
                            </div>

                            <div className="line-Card-details">
                                <p>Type: {line.type}</p>
                                <p>Identification: {line.id}</p>
                                <br />
                            </div>
                            </div>
                        </GlassCard>
                        
                    ))
                }

            </div>     
            <div>
                {
                    lines.length === 0
                    ?<p>No Lines on the System</p>
                    :<p>Enjoy your ride</p>
                }
            </div>            
        </div>
        </>
    )
} 

export default Lines 