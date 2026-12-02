import React from 'react';
import type { IconType } from 'react-icons';
import {
  IoBook,
  IoGlobe,
  IoMusicalNotes,
  IoCode,
  IoFitness,
  IoPlay,
  IoFlask,
} from 'react-icons/io5';
import { FaMountain } from 'react-icons/fa';
import { FiExternalLink } from 'react-icons/fi';
import type { INowData } from '../utils/ahoraApi';

type CardProps = { data: INowData };
type TagsProps = { items: string[]; group: string; tag: string };

// El progreso (número) no cuenta: un 0% no significa que haya un proyecto
const hasContent = (section: INowData[keyof INowData]) =>
  Object.values(section).some((value) => typeof value !== 'number' && value.length > 0);

const Tags = ({ items, group, tag }: TagsProps) =>
  items.length > 0 && (
    <div className={group}>
      {items.map((item) => (
        <span key={item} className={tag}>
          {item}
        </span>
      ))}
    </div>
  );

const ReadingCard = ({ data: { reading } }: CardProps) => (
  <div className="now-modal-reading-content">
    {reading.cover && (
      <img src={reading.cover} alt={reading.title} className="now-modal-book-cover" />
    )}
    <div className="now-modal-reading-info">
      <p className="now-modal-book-title">{reading.title}</p>
      <p className="now-modal-book-author">{reading.author}</p>
    </div>
  </div>
);

const LanguageCard = ({ data: { language } }: CardProps) => (
  <div className="now-modal-language-content">
    <div>
      <p className="now-modal-language-name">{language.name}</p>
      {language.level && <p className="now-modal-language-level">Nivel {language.level} ?</p>}
      <p className="now-modal-language-platform">{language.platform}</p>
    </div>
  </div>
);

const MusicCard = ({ data: { music } }: CardProps) => (
  <div>
    <p className="now-modal-song-title">{music.song}</p>
    <p className="now-modal-song-artist">{music.artist}</p>
    {music.youtubeUrl && (
      <a
        href={music.youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="now-modal-music-link"
      >
        <IoPlay size={12} />
        Ver en YouTube
        <FiExternalLink size={10} />
      </a>
    )}
  </div>
);

const ProjectCard = ({ data: { project } }: CardProps) => (
  <div>
    <p className="now-modal-project-name">{project.name}</p>
    <p className="now-modal-project-description">{project.description}</p>
    <Tags items={project.skills} group="now-modal-tech-tags" tag="now-modal-tech-tag" />
    <div className="now-modal-progress-container">
      <div className="now-modal-progress-track">
        <div className="now-modal-progress-bar" style={{ width: `${project.progress}%` }} />
      </div>
      <p className="now-modal-progress-text">{project.progress}% completado</p>
    </div>
  </div>
);

const LearningCard = ({ data: { learning } }: CardProps) => (
  <div>
    <p className="now-modal-learning-focus">{learning.currentFocus}</p>
    <Tags
      items={learning.technologies}
      group="now-modal-learning-tags"
      tag="now-modal-learning-tag"
    />
  </div>
);

const FitnessCard = ({ data: { fitness } }: CardProps) => (
  <div className="now-modal-fitness-focus">
    <p className="now-modal-fitness-focus-label">Enfoque actual:</p>
    <Tags items={fitness.focus} group="now-modal-fitness-tags" tag="now-modal-fitness-tag" />
  </div>
);

const HikingCard = ({ data: { hiking } }: CardProps) => (
  <div>
    <p className="now-modal-mountain-name">{hiking.lastMountain}</p>
    <p className="now-modal-mountain-location">{hiking.location}</p>
    <div className="now-modal-mountain-details">
      <span>{hiking.elevation}</span>
      <span>{hiking.date}</span>
    </div>
  </div>
);

const ExperimentsCard = ({ data: { experiments } }: CardProps) => (
  <div>
    <p className="now-modal-experiments-focus">{experiments.focus}</p>
    {experiments.current.length > 0 && (
      <div className="now-modal-experiments-section">
        <p className="now-modal-experiments-label">Actual:</p>
        <Tags
          items={experiments.current}
          group="now-modal-experiments-tags"
          tag="now-modal-experiment-tag"
        />
      </div>
    )}
    {experiments.recent && (
      <div className="now-modal-experiments-recent">
        <p className="now-modal-experiments-recent-label">Reciente:</p>
        <p className="now-modal-experiments-recent-text">{experiments.recent}</p>
      </div>
    )}
  </div>
);

type CardConfig = {
  key: keyof INowData;
  title: string;
  icon: IconType;
  body: React.ComponentType<CardProps>;
  className?: string;
};

const CARDS: CardConfig[] = [
  { key: 'reading', title: 'Leyendo', icon: IoBook, body: ReadingCard },
  { key: 'language', title: 'Idioma', icon: IoGlobe, body: LanguageCard },
  { key: 'music', title: 'Escuchando', icon: IoMusicalNotes, body: MusicCard },
  {
    key: 'project',
    title: 'Proyecto Actual',
    icon: IoCode,
    body: ProjectCard,
    className: 'now-modal-project-card',
  },
  { key: 'learning', title: 'Aprendiendo', icon: IoCode, body: LearningCard },
  {
    key: 'fitness',
    title: 'Calistenia',
    icon: IoFitness,
    body: FitnessCard,
    className: 'now-modal-card-fitness',
  },
  {
    key: 'hiking',
    title: 'Último Monte',
    icon: FaMountain,
    body: HikingCard,
    className: 'now-modal-card-hikking',
  },
  { key: 'experiments', title: 'Experimentos', icon: IoFlask, body: ExperimentsCard },
];

const NowCards = ({ data }: CardProps) => (
  <div className="now-modal-grid">
    {CARDS.filter(({ key }) => hasContent(data[key])).map(
      ({ key, title, icon: Icon, body: Body, className = '' }) => (
        <div key={key} className={`now-modal-card ${className}`}>
          <div className="now-modal-card-header">
            <Icon className="now-modal-icon" />
            <h3 className="now-modal-card-title">{title}</h3>
          </div>
          <Body data={data} />
        </div>
      ),
    )}
  </div>
);

export default NowCards;
