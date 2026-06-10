"""
АНТИ-СЛИВ v3.0 — Премиум интерфейс
Статусный, дорогой, современный дизайн
"""

import gradio as gr
import asyncio
from dotenv import load_dotenv
load_dotenv()

from core.evaluator import AntiSlivEvaluator
from core.ai_coach import get_coach
from core.ocr_handler import ocr_handler
from core.proxy_manager_integration import proxy_manager
from database.database import init_db, async_session
from database.models import Essay, Evaluation, User
from loguru import logger
from PIL import Image
import io

evaluator = AntiSlivEvaluator()
coach = get_coach()

# ==================== ПРЕМИУМ ДИЗАЙН ====================
custom_css = """
:root {
    --primary: #0F172A;
    --accent: #F97316;
    --success: #10B981;
}

.gradio-container {
    max-width: 1320px !important;
    margin: auto;
    font-family: "Inter", system-ui, -apple-system, sans-serif;
    background: #0F172A;
    color: #F1F5F9;
}

.gr-button {
    border-radius: 14px !important;
    font-weight: 700 !important;
    transition: all 0.2s cubic-bezier(0.23, 1, 0.32, 1) !important;
    background: linear-gradient(135deg, #F97316, #FB923C) !important;
    color: white !important;
    border: none !important;
    box-shadow: 0 10px 15px -3px rgb(249 115 22 / 0.3);
}

.gr-button:hover {
    transform: translateY(-3px);
    box-shadow: 0 25px 50px -12px rgb(249 115 22 / 0.4);
}

.gr-textbox, .gr-textarea {
    background: #1E2937 !important;
    border: 1px solid #334155 !important;
    border-radius: 16px !important;
    color: #F1F5F9 !important;
}

.result-card {
    background: #1E2937;
    border-radius: 24px;
    padding: 40px;
    box-shadow: 0 30px 60px -15px rgb(0 0 0 / 0.5);
    border: 1px solid #334155;
}

.criterion-row {
    background: #0F172A;
    border: 1px solid #334155;
    border-radius: 18px;
    padding: 22px 26px;
    margin-bottom: 12px;
    transition: all 0.35s cubic-bezier(0.23, 1, 0.32, 1);
}

.criterion-row:hover {
    transform: translateX(10px);
    border-color: #F97316;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.2);
}

.score-badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 800;
    padding: 6px 18px;
    border-radius: 9999px;
    font-size: 13px;
    letter-spacing: 0.8px;
}

.teacher-card {
    background: #1E2937;
    border: 1px solid #334155;
    border-radius: 22px;
    padding: 30px;
    transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.3s ease;
}

.teacher-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.3);
}
"""

async def process_essay(text: str, essay_type: str, image=None, user_name: str = "Демо"):
    if image is not None:
        try:
            img_bytes = io.BytesIO()
            image.save(img_bytes, format="PNG")
            text = await ocr_handler.extract_text_from_image(img_bytes.getvalue())
        except Exception as e:
            return f"❌ Ошибка распознавания: {str(e)}", None

    if not text or len(text) < 200:
        return "❌ Введите текст или загрузите фото (минимум 200 символов)", None

    try:
        proxy = await proxy_manager.get_best_proxy()
        if proxy:
            logger.info("Запрос выполняется через Proxy Manager v6.0")

        result = await evaluator.evaluate(text.strip(), essay_type)

        async with async_session() as session:
            user = User(email=f"{user_name.lower()}@demo.ru", plan="free")
            session.add(user)
            await session.flush()

            essay = Essay(user_id=user.id, text=text, essay_type=essay_type)
            session.add(essay)
            await session.flush()

            eval_obj = Evaluation(
                essay_id=essay.id,
                total_score=result["total_score"],
                max_score=result["max_score"],
                percentage=int(result["total_score"] / result["max_score"] * 100),
                criteria=result.get("criteria", []),
                top_recommendations=result.get("top_recommendations", []),
                overall_tone=result.get("overall_tone", ""),
                strengths=result.get("strengths", []),
                weaknesses=result.get("weaknesses", []),
                ai_reasoning=result.get("ai_reasoning", "")
            )
            session.add(eval_obj)
            await session.commit()

        # Красивый премиум HTML
        html = f"""
        <div class="result-card">
            <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:28px;">
                <div>
                    <div style="color:#F97316; font-size:13px; letter-spacing:4px; font-weight:800;">РЕЗУЛЬТАТ ПРОВЕРКИ</div>
                    <div style="font-size:82px; font-weight:900; line-height:0.82; margin-top:6px; color:white;">
                        {result['total_score']}<span style="font-size:34px; color:#64748B; font-weight:700;">/{result['max_score']}</span>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div style="font-size:58px; font-weight:900; color:#F97316;">{int(result['total_score']/result['max_score']*100)}<span style="font-size:26px;">%</span></div>
                </div>
            </div>

            <div style="background:#0F172A; padding:24px; border-radius:18px; font-size:17.5px; line-height:1.65; border:1px solid #334155;">
                {result.get('overall_tone', '')}
            </div>

            <h3 style="margin:40px 0 20px; font-size:23px; color:#F1F5F9;">Разбор по критериям</h3>
        """

        for c in result.get("criteria", []):
            pct = (c['score'] / c['max']) * 100
            if pct >= 80: color, bg = "#10B981", "#064E3B"
            elif pct >= 50: color, bg = "#F59E0B", "#78350F"
            else: color, bg = "#EF4444", "#7F1D1D"

            html += f"""
            <div class="criterion-row">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <div style="display:flex; align-items:center; gap:16px;">
                        <div class="score-badge" style="background:{bg}; color:{color};">{c['code']}</div>
                        <div style="font-weight:700; font-size:16.5px;">{c['name']}</div>
                    </div>
                    <div style="font-family:monospace; font-size:21px; font-weight:900; color:{color};">{c['score']}/{c['max']}</div>
                </div>
                <div style="color:#94A3B8; font-size:15.5px; line-height:1.7;">{c.get('comment','')}</div>
            </div>
            """

        html += f"""
            <h3 style="margin:44px 0 18px; font-size:23px; color:#F1F5F9;">Главные рекомендации</h3>
            <div style="background:#0F172A; padding:26px; border-radius:18px; border:1px solid #334155;">
        """
        for i, rec in enumerate(result.get("top_recommendations", []), 1):
            html += f"<div style='margin-bottom:14px; display:flex; gap:14px; font-size:15.5px;'><div style='color:#F97316; font-weight:900; width:28px;'>{i}.</div><div>{rec}</div></div>"

        if result.get("ai_reasoning"):
            html += f"""
            <div style="margin-top:36px; padding:26px; background:#0F172A; border-radius:18px; border-left:7px solid #F97316;">
                <div style="font-weight:900; margin-bottom:14px; color:#F97316; font-size:18px;">🧠 Прозрачное объяснение ИИ</div>
                <div style="color:#CBD5E1; line-height:1.8;">{result['ai_reasoning']}</div>
            </div>
            """

        html += "</div></div>"
        return html, result

    except Exception as e:
        logger.error(str(e))
        return f"❌ Ошибка: {str(e)}", None


def ask_coach(question: str, essay_text: str = ""):
    if not question.strip():
        return "Задайте вопрос коучу..."
    return coach.ask(question, essay_text[:900] if essay_text else "")


def create_interface():
    with gr.Blocks(css=custom_css, title="Анти-Слив — Премиум AI-коуч ЕГЭ") as demo:

        gr.HTML("""
        <div style="text-align:center; padding:55px 0 35px;">
            <div style="display:inline-flex; align-items:center; gap:16px; background:#1E2937; padding:12px 36px; border-radius:9999px; border:1px solid #334155;">
                <div style="width:12px; height:12px; background:#F97316; border-radius:50%; animation:pulse 2s infinite;"></div>
                <span style="font-weight:800; color:#F1F5F9; letter-spacing:1.5px; font-size:15px;">АНТИ-СЛИВ 2026</span>
            </div>
            <h1 style="font-size:68px; font-weight:900; margin:20px 0 12px; color:white; letter-spacing:-4px;">Анти-Слив</h1>
            <p style="font-size:22px; color:#94A3B8;">Премиум AI-коуч по написанию сочинений ЕГЭ</p>
        </div>
        """)

        with gr.Tabs():
            with gr.TabItem("Проверка сочинения"):
                with gr.Row():
                    with gr.Column(scale=3):
                        text_input = gr.Textbox(label="Текст сочинения", lines=13, placeholder="Вставьте текст...")
                        image_input = gr.Image(label="Или загрузите фото рукописного текста", type="pil")
                        with gr.Row():
                            essay_type = gr.Dropdown(["ege_russian_27", "oge_russian"], value="ege_russian_27", label="Тип работы")
                            user_name = gr.Textbox(value="Демо", label="Имя")
                        submit_btn = gr.Button("Проверить сочинение", variant="primary", size="lg")

                    with gr.Column(scale=2):
                        result_html = gr.HTML()

                submit_btn.click(fn=process_essay, inputs=[text_input, essay_type, image_input, user_name], outputs=[result_html])

            with gr.TabItem("AI-Коуч"):
                gr.HTML("<h3 style='margin:24px 0 18px; color:white;'>Персональный эксперт ЕГЭ по русскому языку</h3>")
                coach_input = gr.Textbox(label="Задать вопрос", lines=3, placeholder="Почему я теряю баллы по K3?")
                coach_btn = gr.Button("Спросить коуча", variant="secondary")
                coach_output = gr.Textbox(label="Ответ коуча", lines=10, interactive=False)
                coach_btn.click(fn=ask_coach, inputs=[coach_input, text_input], outputs=[coach_output])

            with gr.TabItem("Teacher Dashboard"):
                gr.HTML("""
                <div style="margin:20px 0 30px;">
                    <h3 style="font-size:26px; color:white;">Панель учителя / репетитора</h3>
                </div>
                """)
                with gr.Row():
                    with gr.Column():
                        gr.HTML("""
                        <div class="teacher-card">
                            <div style="font-weight:800; font-size:18px; margin-bottom:16px; color:#F1F5F9;">📊 Статистика класса</div>
                            <div style="display:flex; gap:40px;">
                                <div><div style="font-size:52px; font-weight:900; color:white;">87</div><div style="color:#94A3B8;">Средний балл</div></div>
                                <div><div style="font-size:52px; font-weight:900; color:#F97316;">+4.2</div><div style="color:#94A3B8;">Прогресс за месяц</div></div>
                            </div>
                        </div>
                        """)
                    with gr.Column():
                        gr.HTML("""
                        <div class="teacher-card">
                            <div style="font-weight:800; font-size:18px; margin-bottom:16px; color:#F1F5F9;">👥 Топ ученики</div>
                            <div style="line-height:2.1; color:#CBD5E1;">
                                • Аня С. — 24/24 (топ-3%)<br>
                                • Максим К. — 19/24 (+3 за неделю)<br>
                                • Дарья Л. — 21/24
                            </div>
                        </div>
                        """)
                gr.Button("Скачать отчёт класса (PDF)", variant="secondary")

        gr.HTML("""
        <div style="text-align:center; margin-top:70px; color:#64748B; font-size:13px;">
            Gemini 2.5 Flash + Proxy Manager v6.0 + OCR Vision • Сделано с любовью к качеству
        </div>
        """)

    return demo


if __name__ == "__main__":
    asyncio.run(init_db())
    demo = create_interface()
    demo.launch(
        server_name="127.0.0.1",
        server_port=7860,
        share=False,
        show_error=True
    )
