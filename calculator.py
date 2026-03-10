from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import math
from pathlib import Path

app = FastAPI(title="Calculator API")

# Mount static files
static_path = Path(__file__).parent / "static"
if static_path.exists():
    app.mount("/static", StaticFiles(directory=str(static_path)), name="static")


class CalcRequest(BaseModel):
    expression: str


class CalcResponse(BaseModel):
    result: float
    expression: str


@app.get("/")
async def serve_index():
    """Serve the calculator UI"""
    index_path = Path(__file__).parent / "static" / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return {"message": "Calculator ready. Create static/index.html to use the UI."}


@app.post("/api/calc")
async def calculate(request: CalcRequest):
    """Evaluate a mathematical expression safely"""
    try:
        expression = request.expression.strip()
        
        # Create a safe namespace with only math functions
        safe_dict = {
            "sin": math.sin,
            "cos": math.cos,
            "tan": math.tan,
            "sqrt": math.sqrt,
            "log": math.log,
            "log10": math.log10,
            "pi": math.pi,
            "e": math.e,
            "__builtins__": {},
        }
        
        # Evaluate the expression
        result = eval(expression, safe_dict)
        
        return CalcResponse(result=result, expression=expression)
    
    except ZeroDivisionError:
        raise HTTPException(status_code=400, detail="Division by zero")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Math error: {str(e)}")
    except SyntaxError:
        raise HTTPException(status_code=400, detail="Invalid expression syntax")
    except NameError as e:
        raise HTTPException(status_code=400, detail=f"Unknown function or variable: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Calculation error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)