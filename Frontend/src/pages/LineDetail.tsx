import { useNavigate, useNavigationType, useParams } from "react-router-dom";
import './Lines';
import './LineDetail.css'
import { useEffect, useState } from "react";
import { Button } from "@glinui/ui";

function LineDetail() {
    const { line_id } = useParams<{ line_id: string}> ();
    const lineid = Number(line_id);

    interface Line {
        id: number;
        number: string;
        name: string;
        type: string;
        colour: string;

    }

    interface route {
        id: number;
        direction: string;
        stops?: Stop;
    }

    const [detailledLine, setDetailledLine] = useState<Line | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);

    useEffect(() => {
        async function getLineById() {
            try {
                const responseToLine = await fetch(`/api/v1/lines/${lineid}`)

                if (!responseToLine.ok) {
                    if (responseToLine.status === 404) {
                        setServerError("The requested Line was not found")
                    } else {
                        setServerError(`Server Error: ${responseToLine.status} . Try again later.`)
                    }
                }

                const lineById : Line = await responseToLine.json()

                console.log(lineById)
                setDetailledLine(lineById)

            } catch (error) {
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
            }
            
        }

        getLineById();
    }, [lineid]) ;

    const navigateTo = useNavigate()


    
    return (
        <>
        <div>
            {
                detailledLine ? (
                    <div>
                        <h2 className="p-2">
                            {detailledLine.name}
                        </h2>
                        <div>
                            {
                                serverError !== null
                                ? ( <p> {serverError} </p> )

                                : (
                                    <div>
                                        <p>
                                            Line number {detailledLine.number}
                                        </p>

                                        <p>
                                            Type: {detailledLine.type}
                                        </p>

                                        <p>
                                            Colour on map: {detailledLine.colour}
                                        </p>
                                    </div>
                                    )
                            }
                        </div>

                    </div>
                )
                : <div> <p> Loading Line ... </p></div>
            }
            {
                serverError !== null && (
                    <p>{serverError}</p>
                )
            }

            <Button
            variant="matte"
            onClick={() => (
                navigateTo("/lines")
            )}
            className="navigateLineButton"
            >
                Back to lines
            </Button>

        </div>
        </>
    )
}

export default LineDetail