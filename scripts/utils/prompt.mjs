import readline from 'readline';

/**
 * Create a readline interface for interactive prompts.
 * @returns {readline.Interface}
 */
export function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Ask a question and return the answer.
 * @param {readline.Interface} rl
 * @param {string} question
 * @returns {Promise<string>}
 */
export function ask(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * Ask the user to choose from a list of options.
 * @param {readline.Interface} rl
 * @param {string} question
 * @param {string[]} options
 * @returns {Promise<string>}
 */
export async function choose(rl, question, options) {
  console.log(`\n${question}`);
  options.forEach((opt, i) => {
    console.log(`  ${i + 1}. ${opt}`);
  });

  while (true) {
    const answer = await ask(rl, `Enter choice (1-${options.length}): `);
    const index = parseInt(answer, 10) - 1;
    if (index >= 0 && index < options.length) {
      return options[index];
    }
    console.log('Invalid choice, try again.');
  }
}
