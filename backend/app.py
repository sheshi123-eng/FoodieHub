
import os
import json

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types


# ----------------------------------
# INITIALIZATION
# ----------------------------------

load_dotenv()

app = Flask(__name__)

CORS(app, origins=["http://localhost:5173"])

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")

client = genai.Client(api_key=api_key)

MODEL_NAME = "gemini-3.5-flash-lite"


# ----------------------------------
# HOME ROUTE
# ----------------------------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "FoodieHub AI Backend is running!",
        "status": "success"
    })


# ----------------------------------
# AI CONTENT GENERATOR
# ----------------------------------

@app.route("/api/generate-content", methods=["POST"])
def generate_content():

    try:
        data = request.get_json(silent=True) or {}

        topic = data.get("topic", "").strip()
        category = data.get("category", "Food").strip()

        if not topic:
            return jsonify({
                "error": "Please provide a topic"
            }), 400

        prompt = f"""
        You are a professional food content writer and SEO specialist.

        Create original website content about: {topic}

        Category: {category}

        Return a JSON object with exactly these fields:

        {{
            "title": "Catchy content title",
            "excerpt": "Short summary under 180 characters",
            "article": "Detailed article with headings and paragraphs",
            "seo_title": "SEO title under 70 characters",
            "seo_description": "SEO description under 160 characters",
            "keywords": [
                "keyword 1",
                "keyword 2",
                "keyword 3",
                "keyword 4",
                "keyword 5"
            ]
        }}

        Requirements:
        - Use clear, professional language.
        - Make the article engaging and useful.
        - Include exactly five relevant SEO keywords.
        - Do not invent factual claims.
        - Return valid JSON only.
        """

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )

        generated_data = json.loads(response.text)

        required_fields = [
            "title",
            "excerpt",
            "article",
            "seo_title",
            "seo_description",
            "keywords"
        ]

        for field in required_fields:
            if field not in generated_data:
                raise ValueError(f"Missing generated field: {field}")

        return jsonify({
            "success": True,
            "content": generated_data
        })

    except Exception:
        app.logger.exception("Content generation failed")

        return jsonify({
            "error": "AI content generation failed. Please try again."
        }), 500


# ----------------------------------
# AI SEO ANALYZER
# ----------------------------------

@app.route("/api/analyze-seo", methods=["POST"])
def analyze_seo():

    try:
        data = request.get_json(silent=True) or {}

        title = data.get("title", "").strip()
        article = data.get("article", "").strip()
        keywords = data.get("keywords", "").strip()
        meta_description = data.get("meta_description", "").strip()

        if not title or not article:
            return jsonify({
                "error": "Title and article content are required"
            }), 400

        prompt = f"""
        You are an expert SEO analyst.

        Analyze the following website article.

        TITLE: {title}

        META DESCRIPTION: {meta_description}

        TARGET KEYWORDS: {keywords}

        ARTICLE:
        {article}

        Return a valid JSON object with exactly these fields:

        {{
            "overall_score": 0,
            "title_score": 0,
            "description_score": 0,
            "keyword_score": 0,
            "readability_score": 0,
            "strengths": [
                "strength 1",
                "strength 2"
            ],
            "issues": [
                "issue 1",
                "issue 2"
            ],
            "recommendations": [
                "recommendation 1",
                "recommendation 2"
            ],
            "optimized_title": "Suggested SEO title",
            "meta_description": "Suggested meta description",
            "suggested_keywords": [
                "keyword 1",
                "keyword 2",
                "keyword 3"
            ]
        }}

        Rules:
        - All scores must be integers between 0 and 100.
        - Evaluate the actual article, not just its title.
        - Check keyword relevance and natural usage.
        - Check title and meta description quality and length.
        - Evaluate readability and content structure.
        - Provide specific, practical recommendations.
        - Do not claim that SEO rankings are guaranteed.
        - Return valid JSON only.
        """

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )

        result = json.loads(response.text)

        required_fields = [
            "overall_score",
            "title_score",
            "description_score",
            "keyword_score",
            "readability_score",
            "strengths",
            "issues",
            "recommendations",
            "optimized_title",
            "meta_description",
            "suggested_keywords"
        ]

        for field in required_fields:
            if field not in result:
                raise ValueError(f"Missing analysis field: {field}")

        score_fields = [
            "overall_score",
            "title_score",
            "description_score",
            "keyword_score",
            "readability_score"
        ]

        for field in score_fields:
            score = result[field]

            if (
                not isinstance(score, int)
                or isinstance(score, bool)
                or not 0 <= score <= 100
            ):
                raise ValueError(f"Invalid score: {field}")

        return jsonify({
            "success": True,
            "analysis": result
        })

    except Exception:
        app.logger.exception("SEO analysis failed")

        return jsonify({
            "error": "SEO analysis failed. Please try again."
        }), 500


# ----------------------------------
# RUN SERVER
# ----------------------------------

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
