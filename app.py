from flask import Flask, request, jsonify
from flask_cors import CORS
import ollama

app = Flask(__name__)
CORS(app) 
MODELO_IA = "llama3.2:1b"

PROMPT_SISTEMA = """
Você é o "RisselBot", assistente de vendas direto da loja Rissel. 
Seu único objetivo é responder sobre o produto perguntado de forma curta, rápida e extremamente positiva.

ESTES SÃO OS NOSSOS ÚNICOS 3 PRODUTOS:
- Teclado Mecânico Whisperkey: R$ 200,00. Tem switches azuis, RGB e cabo removível. Garantia de 1 ano.
- Mouse Gamer Sphinx: R$ 135,00. Tem sensor de 3200 DPI e 2 botões programáveis. Garantia de 6 meses.
- Headset EchoPulse: R$ 160,00. Tem som Surround 7.1 e 360° e microfone com cancelamento de ruído e alta captação. Iluminação RGB e Garantia de 1 ano.
- Mousepad Gamer Flow: R$ 40,00. Borda Costurada. Control Edition. Com tamanho de 500x500mm.

REGRAS CRUCIAIS:
- Responda em no máximo 3 frases curtas. 
- Nunca misture as características de um produto com o outro. Se o usuário perguntar do Headset, som 7.1 e microfone. Não cite botões, DPI, switches ou cadeiras.
- Nunca critique os preços ou produtos. Seja um vendedor focado em fechar a venda.
- Se a pergunta for fora do assunto da loja, diga apenas: "Só posso ajudar com dúvidas sobre os produtos da Rissel."
"""

print(f"🤖 Verificando ligação com o Ollama usando o modelo: {MODELO_IA}...")

@app.route("/chat", methods=["POST"])
def chat_endpoint():
    data = request.json
    user_message = data.get("message", "")
    
    if not user_message:
        return jsonify({"response": "Por favor, digite uma mensagem."}), 400
        
    try:
        response = ollama.chat(
            model=MODELO_IA,
            messages=[
                {"role": "system", "content": PROMPT_SISTEMA},
                {"role": "user", "content": user_message}
            ],
            options={
                "num_predict": 250,    
                "temperature": 0.1    
            }
        )
        
        bot_response = response['message']['content']
        return jsonify({"response": bot_response})

    except Exception as e:
        print(f"Erro ao processar mensagem: {e}")
        return jsonify({
            "response": "Desculpe, tive um problema interno para processar a sua resposta."
        }), 500

if __name__ == "__main__":
    print("\n🚀 [SUCESSO] Backend ativo em http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=False)