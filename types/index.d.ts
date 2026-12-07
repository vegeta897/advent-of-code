declare type Example = [string, string | number]
declare type Answer = (
	input: string,
	example?: boolean
) => (string | number) | Promise<string | number>
