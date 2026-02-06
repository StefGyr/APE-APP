import Dexie, { Table } from 'dexie';

export interface LocalAudit {
    id: string; // matches server ID
    dealershipName: string;
    templateTitle: string;
    answers: Record<string, string>; // json string or object
    measures: Record<string, string>;
    responsible?: Record<string, string>; // qId -> name
    status?: Record<string, string>;      // qId -> status
    isSynced: number; // 0 = false, 1 = true
    lastModified: number;
}

export class FieldCoachDB extends Dexie {
    audits!: Table<LocalAudit>;

    constructor() {
        super('FieldCoachDB');
        this.version(1).stores({
            audits: 'id, isSynced, lastModified'
        });
    }
}

export const localDB = new FieldCoachDB();
