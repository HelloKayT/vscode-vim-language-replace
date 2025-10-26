import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    // Main command that accepts arguments
    let disposable = vscode.commands.registerCommand(
        'vimReplace.replaceInSelection',
        async (args?: { find: string; replace: string; flags?: string; useRegex?: boolean; languageId?: string }) => {
            const editor = vscode.window.activeTextEditor;
            
            if (!editor) {
                vscode.window.showErrorMessage('No active editor');
                return;
            }

            // Check language if specified
            if (args?.languageId && editor.document.languageId !== args.languageId) {
                return; // Silently skip if wrong language
            }

            const selection = editor.selection;
            
            if (selection.isEmpty) {
                vscode.window.showWarningMessage('No text selected');
                return;
            }

            // If no args provided, prompt the user
            if (!args || !args.find || args.replace === undefined) {
                const find = await vscode.window.showInputBox({
                    prompt: 'Find (regex pattern)',
                    placeHolder: 'e.g., " or \\s+ or var\\s+'
                });
                
                if (!find) {
                    return;
                }
                
                const replace = await vscode.window.showInputBox({
                    prompt: 'Replace with',
                    placeHolder: 'e.g., \' or   or let '
                });
                
                if (replace === undefined) {
                    return;
                }
                
                args = { find, replace, flags: 'g', useRegex: true };
            }

            const selectedText = editor.document.getText(selection);
            const { find, replace, flags = 'g', useRegex = true } = args;

            try {
                let replacedText: string;
                
                if (useRegex) {
                    const regex = new RegExp(find, flags);
                    replacedText = selectedText.replace(regex, replace);
                } else {
                    // For non-regex, replace all occurrences
                    replacedText = selectedText.split(find).join(replace);
                }

                editor.edit(editBuilder => {
                    editBuilder.replace(selection, replacedText);
                });
            } catch (error) {
                vscode.window.showErrorMessage(`Replace failed: ${error}`);
            }
        }
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}