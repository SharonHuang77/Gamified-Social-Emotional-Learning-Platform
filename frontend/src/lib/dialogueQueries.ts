import { supabase } from './supabase';

export interface QuestionResult {
  questionNumber: number;
  topic: string;
  level: 'healthy' | 'moderate' | 'unhealthy';
  choiceId: string;
}

export interface DialogueSession {
  id: string;
  studentid: string;
  unitid: number;
  session_type: 'pre-class' | 'after-class';
  completed_at: string;
  is_completed: boolean;
  healthy_count: number;
  moderate_count: number;
  unhealthy_count: number;
}

/**
 * 获取学生的 dialogue game 结果
 * @param studentId 学生 ID (例如 "student001")
 * @param unitId 单元 ID (默认 6 = dialogue game)
 * @param sessionType 'pre-class' 或 'after-class'
 * @returns QuestionResult[] 包含每道题的选择
 */
export async function fetchDialogueResults(
  studentId: string,
  unitId: number = 6,
  sessionType: 'pre-class' | 'after-class' = 'pre-class'
): Promise<QuestionResult[]> {
  try {
    // 1. 先找到 session
    const { data: session, error: sessionError } = await supabase
      .from('student_dialogue_sessions')
      .select('id')
      .eq('studentid', studentId)
      .eq('unitid', unitId)
      .eq('session_type', sessionType)
      .single();

    if (sessionError) {
      console.error('Session not found:', sessionError);
      return [];
    }

    if (!session) {
      console.log('No session found for:', { studentId, unitId, sessionType });
      return [];
    }

    // 2. 获取该 session 的所有答案
    const { data: answers, error: answersError } = await supabase
      .from('student_dialogue_answers')
      .select('question_number, topic, choice_id, health_level')
      .eq('session_id', session.id)
      .order('question_number');

    if (answersError) {
      console.error('Error fetching answers:', answersError);
      return [];
    }

    // 3. 转换成 QuestionResult 格式
    return (answers || []).map((answer: any) => ({
      questionNumber: answer.question_number,
      topic: answer.topic,
      level: answer.health_level as 'healthy' | 'moderate' | 'unhealthy',
      choiceId: answer.choice_id,
    }));
  } catch (error) {
    console.error('Error in fetchDialogueResults:', error);
    return [];
  }
}

/**
 * 保存学生的 dialogue game 结果
 * @param studentId 学生 ID
 * @param unitId 单元 ID (默认 6)
 * @param sessionType 'pre-class' 或 'after-class'
 * @param results 每道题的答案
 */
export async function saveDialogueResults(
  studentId: string,
  results: QuestionResult[],
  unitId: number = 6,
  sessionType: 'pre-class' | 'after-class' = 'pre-class'
): Promise<boolean> {
  try {
    // 计算 health counts
    const healthyCounts = {
      healthy: results.filter((r) => r.level === 'healthy').length,
      moderate: results.filter((r) => r.level === 'moderate').length,
      unhealthy: results.filter((r) => r.level === 'unhealthy').length,
    };

    // 1. Upsert session (如果已存在就更新，不存在就插入)
    const { data: session, error: sessionError } = await supabase
      .from('student_dialogue_sessions')
      .upsert(
        {
          studentid: studentId,
          unitid: unitId,
          session_type: sessionType,
          is_completed: true,
          healthy_count: healthyCounts.healthy,
          moderate_count: healthyCounts.moderate,
          unhealthy_count: healthyCounts.unhealthy,
          completed_at: new Date().toISOString(),
        },
        {
          onConflict: 'studentid,unitid,session_type', // 根据 UNIQUE constraint
        }
      )
      .select()
      .single();

    if (sessionError) {
      console.error('Error saving session:', sessionError);
      return false;
    }

    // 2. 删除旧答案（如果有）
    const { error: deleteError } = await supabase
      .from('student_dialogue_answers')
      .delete()
      .eq('session_id', session.id);

    if (deleteError) {
      console.error('Error deleting old answers:', deleteError);
    }

    // 3. 插入新答案
    const answersToInsert = results.map((result) => ({
      session_id: session.id,
      question_number: result.questionNumber,
      topic: result.topic,
      choice_id: result.choiceId,
      health_level: result.level,
    }));

    const { error: insertError } = await supabase
      .from('student_dialogue_answers')
      .insert(answersToInsert);

    if (insertError) {
      console.error('Error inserting answers:', insertError);
      return false;
    }

    console.log('✅ Successfully saved dialogue results!');
    return true;
  } catch (error) {
    console.error('Error in saveDialogueResults:', error);
    return false;
  }
}

/**
 * 获取学生的 session 信息（包括 health counts）
 */
export async function fetchDialogueSession(
  studentId: string,
  unitId: number = 6,
  sessionType: 'pre-class' | 'after-class' = 'pre-class'
): Promise<DialogueSession | null> {
  try {
    const { data, error } = await supabase
      .from('student_dialogue_sessions')
      .select('*')
      .eq('studentid', studentId)
      .eq('unitid', unitId)
      .eq('session_type', sessionType)
      .single();

    if (error) {
      console.error('Error fetching session:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in fetchDialogueSession:', error);
    return null;
  }
}
