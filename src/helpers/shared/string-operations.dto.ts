export function inArchiveMessage(entity: any) {
  return entity.isDeleted ? 'in the archive' : '';
}

export function splitAtCapitalLetters(input: string): string[] {
  return input.split(/(?=[A-Z])/);
}

export function pascalToSeparated(pascalStr: string, separator = ' ') {
  return pascalStr
    .replace(/([a-z])([A-Z])/g, '$1' + separator + '$2') // Add separator between lowercase and uppercase letters
    .replace(/([A-Z])([A-Z][a-z])/g, '$1' + separator + '$2') // Add separator between consecutive uppercase letters
    .toLowerCase(); // Convert the entire string to lowercase
}

export function discoverNumbersInMagicString(magicString: string): number[] {
  const numbers: number[] = [];
  const regex = /\d+(\.\d+)?/g; // Regular expression to match integers and floating-point numbers
  let match: RegExpExecArray | null;

  while ((match = regex.exec(magicString)) !== null) {
    numbers.push(parseFloat(match[0]));
  }

  return numbers;
}
