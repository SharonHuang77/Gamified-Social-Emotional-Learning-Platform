import type {ReactNode} from "react";

// General types used across the React application
export type StudentInfo = {
  studentName: string;
  studentId: string;
};

// Mapping Game related types
export type HandleDrop = (e: React.DragEvent<HTMLDivElement>) => void;

export type RemoveIcon = (id: string) => void;

export type MappingGameProps = {
  onMapReady?: (mapData: MapData) => void;
  studentInfo: StudentInfo;
  unitId?: number;
  postClass?: boolean;
};

export type Icon = {
  id: string;
  label: string;
  iconComponent?: ReactNode;
};

export type PlacedIcon = Icon & {
  x: number;
  y: number;
  id: string;
};

export type MapData = {
  studentName: string;
  studentId: string;
  timestamp: string;
  placements: {
    iconId: string;
    label: string;
    emoji?: string;
    x: number;
    y: number;
  }[];
};
