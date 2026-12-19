import stylistic from "@stylistic/eslint-plugin";
import tseslint from "typescript-eslint";

const itemsOf = node => node.type === "CallExpression" || node.type === "NewExpression"
    ? node.arguments
    : node.params;

const argumentLayout = {
    meta: { type: "layout", fixable: "whitespace", schema: [] },
    create(context) {
        const source = context.sourceCode;
        const check = node => {
            const items = itemsOf(node);
            if (items.length < 2) return;

            const last = items[items.length - 1];
            const isParen = t => t.value === "(";
            const open = node.type.endsWith("Expression") && node.arguments
                ? source.getTokenAfter(node.typeArguments ?? node.callee, isParen)
                : source.getTokenBefore(items[0], isParen);
            let close = source.getTokenAfter(last);
            while (close && close.value !== ")") close = source.getTokenAfter(close);
            if (!open || !close) return;

            const text = source.text.slice(open.range[0], close.range[1]);
            const isMultiline = text.includes("\n");
            const isShort = !isMultiline && text.length <= 40;
            const mustBreak = isMultiline || (items.length >= 3 && !isShort);
            if (!mustBreak) return;

            const edits = [];
            let previous = open;
            for (const item of items) {
                let first = source.getFirstToken(item);
                while (true) {
                    const before = source.getTokenBefore(first);
                    if (before.value !== "(" || before.range[0] <= open.range[0]) break;
                    first = before;
                }
                const separator = source.getTokenBefore(first, { includeComments: true });
                if (separator.loc.end.line === first.loc.start.line)
                    edits.push([[separator.range[1], first.range[0]], "\n"]);
                previous = first;
            }

            const beforeClose = source.getTokenBefore(close, { includeComments: true });
            const isComment = beforeClose.type === "Line";
            if (!isComment) {
                const tail = beforeClose.value === "," ? source.getTokenBefore(beforeClose) : beforeClose;
                if (tail.range[1] !== close.range[0])
                    edits.push([[tail.range[1], close.range[0]], ""]);
            }
            if (edits.length === 0) return;

            context.report({
                node,
                message: "one item per line",
                fix: fixer => edits.map(([range, value]) => fixer.replaceTextRange(range, value)),
            });
        };
        return {
            CallExpression: check,
            NewExpression: check,
            FunctionDeclaration: check,
            FunctionExpression: check,
            ArrowFunctionExpression: check,
            TSDeclareFunction: check,
            TSMethodSignature: check,
            TSFunctionType: check,
        };
    },
};

export default [{
    files: ["**/*.ts", "**/*.tsx"],
    ignores: ["**/tests/**", "**/dist/**", "**/node_modules/**"],
    languageOptions: {
        parser: tseslint.parser,
        parserOptions: { ecmaFeatures: { jsx: true } },
    },
    linterOptions: { noInlineConfig: true },
    plugins: {
        "@stylistic": stylistic,
        nova: { rules: { "argument-layout": argumentLayout } },
    },
    rules: {
        "nova/argument-layout": "error",
        "@stylistic/indent": ["error", 4, { SwitchCase: 1, ignoredNodes: ["TSTypeParameterInstantiation", "TSUnionType", "TSIntersectionType", "ConditionalExpression *", "JSXElement *", "JSXElement", "JSXFragment", "JSXFragment *"] }],
    },
}];
