"""
АНТИ-СЛИВ — Главный файл запуска (FastAPI + Gradio)
"""

import asyncio
from fastapi import FastAPI
from gradio_app import create_interface
import uvicorn
from database.database import init_db
from loguru import logger
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Анти-Слив API", version="3.0")

# Подключаем Gradio как подприложение
demo = create_interface()
app = demo.app

@app.on_event("startup")
async def startup():
    await init_db()
    logger.info("🚀 Анти-Слив запущен")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 7860))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
