type HelloProps = { name: string };

export function Hello({ name }: HelloProps) {
    return <p>Hello, {name}!</p>;
}