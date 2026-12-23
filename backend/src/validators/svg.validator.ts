import { SaxesParser } from "saxes";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

export const MAX_SVG_SIZE = 512 * 1024;

const allowedElements = new Set([
    "svg",
    "g",
    "path",
    "rect",
    "circle",
    "ellipse",
    "line",
    "polyline",
    "polygon",
    "defs",
    "clipPath",
    "mask",
    "linearGradient",
    "radialGradient",
    "stop",
    "title",
    "desc",
]);

const allowedAttributes = new Set([
    "xmlns",
    "xmlns:xlink",
    "version",
    "id",
    "class",
    "viewBox",
    "width",
    "height",
    "preserveAspectRatio",

    "x",
    "y",
    "x1",
    "x2",
    "y1",
    "y2",
    "cx",
    "cy",
    "r",
    "rx",
    "ry",
    "fx",
    "fy",

    "d",
    "points",
    "transform",

    "fill",
    "fill-rule",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-opacity",
    "stroke-dasharray",
    "stroke-dashoffset",
    "opacity",

    "clip-path",
    "clip-rule",
    "clipPathUnits",
    "mask",
    "maskUnits",
    "maskContentUnits",

    "gradientUnits",
    "gradientTransform",
    "spreadMethod",
    "offset",
    "stop-color",
    "stop-opacity",

    "role",
    "aria-label",
    "aria-hidden",
    "focusable",
    "data-name",
]);

const paintAttributes = new Set([
    "fill",
    "stroke",
    "stop-color",
]);

const isSafePaint = (value: string) => {
    return (
        /^#[a-f\d]{3,8}$/i.test(value) ||
        /^[a-z]+$/i.test(value) ||
        /^rgba?\([\d.,%\s]+\)$/i.test(value) ||
        /^url\(#[\w.-]+\)$/.test(value)
    );
};

export const validateSvg = (data: Buffer): boolean => {
    if (!data.length || data.length > MAX_SVG_SIZE) {
        return false;
    }

    try {
        const content = new TextDecoder("utf-8", {
            fatal: true,
        }).decode(data);

        if (
            /<!DOCTYPE/i.test(content) ||
            /<!ENTITY/i.test(content)
        ) {
            return false;
        }

        const parser = new SaxesParser({
            xmlns: true,
        });

        let hasRoot = false;
        let hasDrawing = false;
        let depth = 0;
        let elementCount = 0;

        const reject = (): never => {
            throw new Error("Invalid SVG.");
        };

        parser.on("error", reject);
        parser.on("doctype", reject);
        parser.on("processinginstruction", reject);
        parser.on("cdata", reject);

        parser.on("xmldecl", (declaration) => {
            if (
                declaration.encoding &&
                declaration.encoding.toLowerCase() !== "utf-8"
            ) {
                reject();
            }
        });

        parser.on("opentag", (tag) => {
            depth++;
            elementCount++;

            if (depth > 40 || elementCount > 5000) {
                reject();
            }

            if (!hasRoot) {
                if (tag.name !== "svg") {
                    reject();
                }

                hasRoot = true;
            }

            if (
                tag.uri !== SVG_NAMESPACE ||
                !allowedElements.has(tag.name)
            ) {
                reject();
            }

            if (
                [
                    "path",
                    "rect",
                    "circle",
                    "ellipse",
                    "line",
                    "polyline",
                    "polygon",
                ].includes(tag.name)
            ) {
                hasDrawing = true;
            }

            for (const attribute of Object.values(tag.attributes)) {
                const name = attribute.name;
                const value = attribute.value.trim();

                if (!allowedAttributes.has(name)) {
                    reject();
                }

                if (
                    name === "xmlns" &&
                    value !== SVG_NAMESPACE
                ) {
                    reject();
                }

                if (
                    name === "xmlns:xlink" &&
                    value !== "http://www.w3.org/1999/xlink"
                ) {
                    reject();
                }

                if (
                    paintAttributes.has(name) &&
                    !isSafePaint(value)
                ) {
                    reject();
                }

                if (
                    (name === "clip-path" || name === "mask") &&
                    value !== "none" &&
                    !/^url\(#[\w.-]+\)$/.test(value)
                ) {
                    reject();
                }
            }
        });

        parser.on("closetag", () => {
            depth--;
        });

        parser.write(content).close();

        return hasRoot && hasDrawing && depth === 0;
    } catch {
        return false;
    }
};