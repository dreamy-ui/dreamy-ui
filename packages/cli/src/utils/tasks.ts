import { spinner } from "@clack/prompts";

type MaybePromise<T> = T | Promise<T>;

type MessageFn = (message: string) => void;

interface Task {
	title: string;
	task: (message: MessageFn) => MaybePromise<string | void>;
	enabled?: boolean;
}

export async function tasks(taskList: Task[], options: { silent?: boolean } = {}) {
	for await (const task of taskList) {
		if (task.enabled === false) continue;

		if (options.silent) {
			await task.task(() => {});
			continue;
		}

		const s = spinner();
		s.start(task.title);

		try {
			const result = await task.task(s.message);

			s.stop(result || task.title);
		} catch (error) {
			s.stop(`${task.title}\n` + String(error));
			throw error;
		}
	}
}
