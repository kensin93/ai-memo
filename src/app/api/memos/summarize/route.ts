import { NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'

export const runtime = 'nodejs'

type SummarizeRequestBody = {
  title?: string
  content: string
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY가 설정되지 않았습니다.' },
        { status: 500 }
      )
    }

    const body = (await req.json()) as Partial<SummarizeRequestBody>
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''

    if (!content) {
      return NextResponse.json(
        { error: '요약할 내용(content)이 비어 있습니다.' },
        { status: 400 }
      )
    }

    const ai = new GoogleGenAI({ apiKey })

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: [
                '다음 메모를 요약해줘.',
                title ? `제목: ${title}` : null,
                `본문:\n${content}`,
              ]
                .filter(Boolean)
                .join('\n'),
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          '당신은 메모 요약 도우미입니다. 출력은 한국어로 작성합니다. 3~5줄의 핵심 요약만 제공하세요. 민감정보(전화번호, 이메일, 계정, 비밀번호 등)가 포함되어도 그대로 복제하지 말고 일반화/마스킹하세요.',
        temperature: 0.2,
        maxOutputTokens: 256,
      },
    })

    const summary = (response.text ?? '').trim()
    if (!summary) {
      return NextResponse.json(
        { error: '요약 생성에 실패했습니다(빈 응답).' },
        { status: 502 }
      )
    }

    return NextResponse.json({ summary })
  } catch {
    return NextResponse.json(
      { error: '요약 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

