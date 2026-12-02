export interface INowData {
  reading: { title: string; author: string; cover: string };
  language: { name: string; level: string; platform: string };
  music: { song: string; artist: string; youtubeUrl: string };
  project: { name: string; description: string; skills: string[]; progress: number };
  learning: { currentFocus: string; technologies: string[] };
  fitness: { focus: string[] };
  hiking: { lastMountain: string; location: string; elevation: string; date: string };
  experiments: { focus: string; current: string[]; recent: string };
}

export interface INow {
  datos: INowData;
  updatedAt: string | null;
}

// Devuelve null si la API no responde
export const fetchNow = async (): Promise<INow | null> => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ahora`);
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Failed to fetch now', error);
    return null;
  }
};
