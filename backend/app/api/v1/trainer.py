"""
Trainer API endpoints for step-by-step essay writing practice.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from loguru import logger
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.gemini_service import GeminiService
from app.services.achievement_service import AchievementService

router = APIRouter()
gemini_service = GeminiService()


# ---- Models ----

class StepAnswer(BaseModel):
    answer: str = Field(..., min_length=10, max_length=5000)


# ---- Trainer Steps ----

TRAINER_STEPS = [
    {
        "id": "step_1",
        "title": "Формулировка проблемы",
        "description": "Научись точно формулировать проблему исходного текста.",
        "theory": (
            "Проблема — это вопрос, над которым размышляет автор текста. "
            "В сочинении ЕГЭ проблема должна быть сформулирована чётко, в 1-2 предложениях, "
            "в самом начале работы.\n\n"
            "Хороший пример:\n"
            "«В предложенном для анализа тексте автор поднимает проблему влияния технологий "
            "на человеческие отношения.»\n\n"
            "Частые ошибки:\n"
            "• Подмена проблемы темой («В тексте говорится о технологиях»)\n"
            "• Слишком общая формулировка («Проблемы современного мира»)\n"
            "• Отсутствие автора («В нашем мире технологии...»)"
        ),
        "exercise_prompt": "Прочитай текст ниже и сформулируй проблему одним предложением:\n\n«Мы живём в эпоху, когда информация доступна одним кликом. Но парадокс: чем больше мы знаем, тем меньше понимаем...»",
        "expected_elements": ["проблема", "текст", "автор"],
        "xp_reward": 30,
    },
    {
        "id": "step_2",
        "title": "Комментарий к проблеме",
        "description": "Научись комментировать проблему с двумя примерами-иллюстрациями.",
        "theory": (
            "Комментарий — это разъяснение проблемы автором текста. "
            "Нужно привести 2 примера-иллюстрации из текста и пояснить их.\n\n"
            "Структура комментария:\n"
            "1. Первый пример-иллюстрация + пояснение\n"
            "2. Второй пример-иллюстрация + пояснение\n"
            "3. Смысловая связь между примерами\n\n"
            "Важно: примеры должны быть ИЗ ТЕКСТА, не из головы!"
        ),
        "exercise_prompt": "Найди в тексте 2 примера-иллюстрации к проблеме и поясни их. Напиши 3-4 предложения.",
        "expected_elements": ["пример", "пояснение", "связь"],
        "xp_reward": 40,
    },
    {
        "id": "step_3",
        "title": "Позиция автора",
        "description": "Научись определять и формулировать позицию автора.",
        "theory": (
            "Позиция автора — это отношение автора к сформулированной проблеме. "
            "Она может быть выражена прямо или косвенно.\n\n"
            "Как найти позицию автора:\n"
            "1. Задай вопрос: «Что автор хочет сказать этой проблемой?»\n"
            "2. Ищи оценочные суждения, эмоциональные фразы\n"
            "3. Обрати внимание на финал текста — часто позиция там\n\n"
            "Формула: «Автор считает, что...» / «Автор убеждён, что...» / "
            "«Автор хочет донести мысль, что...»"
        ),
        "exercise_prompt": "Определи позицию автора текста и вырази своё отношение к ней (согласен/не согласен + почему).",
        "expected_elements": ["позиция", "автор", "соглас"],
        "xp_reward": 40,
    },
    {
        "id": "step_4",
        "title": "Собственная позиция и аргументация",
        "description": "Научись обосновывать свою позицию аргументами из литературы.",
        "theory": (
            "Собственная позиция должна быть:\n"
            "1. Чётко сформулирована\n"
            "2. Обоснована минимум 1 аргументом\n"
            "3. Аргумент — из литературы, истории, науки или жизни\n\n"
            "Структура аргумента:\n"
            "- Назови произведение и автора\n"
            "- Кратко опиши ситуацию из произведения\n"
            "- Объясни, КАК это подтверждает твою позицию"
        ),
        "exercise_prompt": "Сформулируй свою позицию по проблеме текста и приведи аргумент из литературного произведения.",
        "expected_elements": ["позиция", "аргумент", "произведение"],
        "xp_reward": 50,
    },
    {
        "id": "step_5",
        "title": "Смысловая цельность и композиция",
        "description": "Научись писать логически связное сочинение.",
        "theory": (
            "Структура сочинения ЕГЭ:\n"
            "1. Вступление — формулировка проблемы (1-2 предложения)\n"
            "2. Комментарий — 2 примера из текста (3-5 предложений)\n"
            "3. Позиция автора — что думает автор (1-2 предложения)\n"
            "4. Собственная позиция + аргумент (3-5 предложений)\n"
            "5. Заключение — вывод (1-2 предложения)\n\n"
            "Логические переходы:\n"
            "«Обратим внимание на...», «Действительно,...», «Таким образом,...»"
        ),
        "exercise_prompt": "Напиши сочинение по заданной теме, соблюдая структуру из 5 абзацев.",
        "expected_elements": ["вступление", "комментарий", "позиция", "заключение"],
        "xp_reward": 60,
    },
    {
        "id": "step_6",
        "title": "Речевые нормы",
        "description": "Повтори основные речевые ошибки и как их избежать.",
        "theory": (
            "Типичные речевые ошибки:\n"
            "1. Плеоназм — лишние слова («свободная вакансия»)\n"
            "2. Тавтология — повтор однокоренных слов («рассказать рассказ»)\n"
            "3. Неверное употребление слов («играть значение» вместо «иметь значение»)\n"
            "4. Нарушение лексической сочетаемости"
        ),
        "exercise_prompt": "Найди и исправь речевые ошибки в предложениях ниже.",
        "expected_elements": ["ошибка", "исправл"],
        "xp_reward": 30,
    },
    {
        "id": "step_7",
        "title": "Орфография",
        "description": "Повтори основные орфографические правила для ЕГЭ.",
        "theory": (
            "Частые орфографические ошибки:\n"
            "1. НЕ с разными частями речи\n"
            "2. Н и НН в суффиксах\n"
            "3. Чередующиеся гласные в корне\n"
            "4. Правописание приставок ПРЕ- и ПРИ-\n"
            "5. Гласные после шипящих"
        ),
        "exercise_prompt": "Выбери правильный вариант написания слов в предложениях.",
        "expected_elements": ["правописание", "правил"],
        "xp_reward": 30,
    },
    {
        "id": "step_8",
        "title": "Пунктуация",
        "description": "Повтори правила расстановки знаков препинания.",
        "theory": (
            "Частые пунктуационные ошибки:\n"
            "1. Запятые в сложноподчинённых предложениях\n"
            "2. Запятые при причастных и деепричастных оборотах\n"
            "3. Тире между подлежащим и сказуемым\n"
            "4. Запятые при однородных членах\n"
            "5. Двоеточ0е и тире в бессоюзном предложении"
        ),
        "exercise_prompt": "Расставь знаки препинания в предложениях.",
        "expected_elements": ["запят", "знак"],
        "xp_reward": 30,
    },
    {
        "id": "step_9",
        "title": "Грамматика",
        "description": "Повтори основные грамматические нормы.",
        "theory": (
            "Частые грамматические ошибки:\n"
            "1. Неправильное построение предложения с деепричастным оборотом\n"
            "2. Нарушение связи между подлежащим и сказуемым\n"
            "3. Неправильное употребление падежной формы\n"
            "4. Ошибки при однородных членах\n"
            "5. Неправильное употребление причастного оборота"
        ),
        "exercise_prompt": "Найди и исправь грамматические ошибки в предложениях.",
        "expected_elements": ["грамматик", "ошибк"],
        "xp_reward": 30,
    },
    {
        "id": "step_10",
        "title": "Финальное сочинение",
        "description": "Напиши полное сочинение по реалистичной теме ЕГЭ.",
        "theory": (
            "Теперь ты готов написать полное сочинение! Помни:\n"
            "- Следуй структуре из 5 абзацев\n"
            "- Используй все навыки, которые ты прошёл\n"
            "- Перечитай и проверь перед отправкой\n"
            "- Не забудь про аргумент из литературы\n\n"
            "Удачи! Ты справишься!"
        ),
        "exercise_prompt": "Напиши сочинение по тексту (200-300 слов). Тема будет предоставлена.",
        "expected_elements": ["проблема", "комментарий", "позиция", "аргумент"],
        "xp_reward": 100,
    },
]


@router.get("/steps")
async def get_trainer_steps():
    """Get all trainer steps."""
    return {
        "total_steps": len(TRAINER_STEPS),
        "total_xp": sum(step["xp_reward"] for step in TRAINER_STEPS),
        "steps": [
            {
                "id": s["id"],
                "title": s["title"],
                "description": s["description"],
                "xp_reward": s["xp_reward"],
            }
            for s in TRAINER_STEPS
        ],
    }


@router.get("/steps/{step_id}")
async def get_trainer_step(step_id: str):
    """Get a specific trainer step with full content."""
    for step in TRAINER_STEPS:
        if step["id"] == step_id:
            return step
    raise HTTPException(status_code=404, detail="Step not found")


@router.post("/steps/{step_id}/check")
async def check_trainer_answer(
    step_id: str,
    answer: StepAnswer,
    user_id: str = "demo_user",
):
    """Check a trainer step answer using AI and return feedback."""
    step = None
    for s in TRAINER_STEPS:
        if s["id"] == step_id:
            step = s
            break

    if not step:
        raise HTTPException(status_code=404, detail="Step not found")

    # Check minimum length
    word_count = len(answer.answer.split())
    if word_count < 10:
        return {
            "step_id": step_id,
            "passed": False,
            "score": 0,
            "max_score": step["xp_reward"],
            "feedback": "Ответ слишком короткий. Напиши подробнее (минимум 10 слов).",
            "next_step": None,
        }

    # AI-powered answer check
    try:
        check_prompt = (
            f"Ты — репетитор ЕГЭ по русскому языку. Оцени ответ ученика на задание из тренажёра.\n\n"
            f"Задание: {step['title']}\n"
            f"Инструкция: {step['exercise_prompt']}\n"
            f"Ожидаемые элементы: {', '.join(step.get('expected_elements', []))}\n\n"
            f"Ответ ученика: {answer.answer}\n\n"
            f"Верни ТОЛЬКО JSON:\n"
            f"{{\n"
            f'  "passed": true/false,\n'
            f'  "score_percent": 0-100,\n'
            f'  "feedback": "Подробная обратная связь на русском языке. Что хорошо, что можно улучшить.",\n'
            f'  "missing_elements": ["список элементов, которых не хватает"],\n'
            f'  "suggestions": ["список конкретных рекомендаций"]\n'
            f"}}"
        )

        response = await gemini_service.chat_ask(
            question=check_prompt,
            context={"step_id": step_id, "step_title": step["title"]},
        )

        # Parse AI response
        import json
        import re

        # Try to extract JSON from response
        json_match = re.search(r"\{[\s\S]*\}", response)
        if json_match:
            ai_result = json.loads(json_match.group())
        else:
            ai_result = {
                "passed": word_count >= 30,
                "score_percent": min(100, word_count * 3),
                "feedback": response,
                "missing_elements": [],
                "suggestions": ["Попробуй добавить больше деталей."],
            }

        xp_earned = 0
        if ai_result.get("passed", False):
            xp_earned = step["xp_reward"]
        else:
            xp_earned = int(step["xp_reward"] * ai_result.get("score_percent", 0) / 100)

        # Determine next step
        current_idx = next((i for i, s in enumerate(TRAINER_STEPS) if s["id"] == step_id), -1)
        next_step = TRAINER_STEPS[current_idx + 1]["id"] if current_idx >= 0 and current_idx + 1 < len(TRAINER_STEPS) else None

        return {
            "step_id": step_id,
            "passed": ai_result.get("passed", False),
            "score_percent": ai_result.get("score_percent", 0),
            "xp_earned": xp_earned,
            "feedback": ai_result.get("feedback", ""),
            "missing_elements": ai_result.get("missing_elements", []),
            "suggestions": ai_result.get("suggestions", []),
            "next_step": next_step,
        }

    except Exception as e:
        logger.error(f"Trainer answer check failed: {e}")
        # Fallback: basic check
        word_count = len(answer.answer.split())
        passed = word_count >= 30
        xp_earned = step["xp_reward"] if passed else 0

        return {
            "step_id": step_id,
            "passed": passed,
            "score_percent": min(100, word_count * 3),
            "xp_earned": xp_earned,
            "feedback": "Проверка не удалась, но ответ принят на основе длины.",
            "missing_elements": [],
            "suggestions": [],
            "next_step": None,
        }
