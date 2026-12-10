import { ScriptItem, Folder } from '../types';
import { DEFAULT_FOLDERS, INITIAL_SCRIPTS } from '../data/defaults';

const SCRIPTS_STORAGE_KEY = 'scriptvox_scripts_v1';
const FOLDERS_STORAGE_KEY = 'scriptvox_folders_v1';

export function getStoredFolders(): Folder[] {
  try {
    const raw = localStorage.getItem(FOLDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored folders:', err);
  }
  saveFolders(DEFAULT_FOLDERS);
  return DEFAULT_FOLDERS;
}

export function saveFolders(folders: Folder[]): void {
  try {
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
  } catch (err) {
    console.error('Error saving folders to storage:', err);
  }
}

export function getStoredScripts(): ScriptItem[] {
  try {
    const raw = localStorage.getItem(SCRIPTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored scripts:', err);
  }
  saveScripts(INITIAL_SCRIPTS);
  return INITIAL_SCRIPTS;
}

export function saveScripts(scripts: ScriptItem[]): void {
  try {
    localStorage.setItem(SCRIPTS_STORAGE_KEY, JSON.stringify(scripts));
  } catch (err) {
    console.error('Error saving scripts to storage:', err);
  }
}
