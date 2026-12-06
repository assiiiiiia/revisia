import { Injectable } from '@angular/core';

export interface ExplainRequest {
  question: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  teacherExplanation: string;
  language: string;
}

const EXPLAIN_URL = 'http://localhost:8080/api/ai/explain';

@Injectable({ providedIn: 'root' })
export class Explain {
  // POST + read the SSE stream; onChunk receives each piece of text as it arrives
  async stream(req: ExplainRequest, onChunk: (text: string) => void, signal: AbortSignal): Promise<void> {
    const res = await fetch(EXPLAIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(req),
      signal,
    });
    if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    for (;;) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

      let end: number;
      while ((end = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (this.handle(block, onChunk)) return; // "done" event
      }
    }
  }

  // one SSE block -> true when the stream is finished
  private handle(block: string, onChunk: (text: string) => void): boolean {
    let name = 'message';
    const data: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) name = line.slice(6).trim();
      else if (line.startsWith('data:')) data.push(line.slice(5).trimStart());
    }
    const payload = data.join('\n');

    if (name === 'error') throw new Error(payload);
    if (name === 'done') return true;
    if (name === 'chunk' && payload) onChunk(JSON.parse(payload).t);
    return false;
  }
}