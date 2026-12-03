import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest): Promise<NextResponse> {
    try {
        const user = await getAuthUser();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const quizIdParam = req.nextUrl.searchParams.get('quizId');

        if (!quizIdParam) {
            return NextResponse.json({ error: 'quizId is required' }, { status: 400 });
        }

        const quizId = quizIdParam;

        try {
            const quiz = await prisma.quiz.findUnique({
                where: { id: quizId },
                include: { questions: true },
            });

            if (!quiz) {
                return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
            }

            const { questions, ...quizFields } = quiz;
            return NextResponse.json({
                ...quizFields,
                questions: questions.map((question) => {
                    const { correctAnswer, correctAnswers, explanation, ...safeQuestion } = question;
                    void correctAnswer;
                    void correctAnswers;
                    void explanation;
                    return safeQuestion;
                }),
            });
        } catch (error) {
            console.error('Error fetching quiz:', error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
        }
    } catch (error) {
        console.error('Error fetching quiz:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
