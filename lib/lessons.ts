import data from "@/data/lessons.json";

// A line worth learning in a family, deep enough to show where it leads.
export type Lesson = {
  id: string;
  name: string;
  eco: string;
  moves: string[];
};

const lessons = data as Record<string, Lesson[]>;

export function lessonsFor(family: string) {
  return lessons[family] ?? [];
}

export function lessonById(id: string) {
  for (const list of Object.values(lessons)) {
    const found = list.find((lesson) => lesson.id === id);
    if (found) return found;
  }
  return null;
}
