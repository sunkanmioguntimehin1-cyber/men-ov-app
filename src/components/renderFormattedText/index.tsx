import { Text, View } from "react-native";
import { ParseInlineFormatting } from "../parseInlineFormatting";

interface RenderFormattedTextOptions {
  textColor?: string;
  linkColor?: string;
}

export const RenderFormattedText = (
  text: string,
  options?: RenderFormattedTextOptions,
): React.ReactNode => {
  const { textColor = "white", linkColor = "#ADD8E6" } = options || {};
  const elements: React.ReactNode[] = [];
  const lines = text.split("\n");

  lines.forEach((line, lineIndex) => {
    if (!line.trim()) {
      elements.push(<View key={`space-${lineIndex}`} style={{ height: 8 }} />);
      return;
    }

    if (line.trim().startsWith("- ")) {
      const content = line.replace(/^-\s*/, "");
      const formatted = ParseInlineFormatting(content, { textColor, linkColor });
      elements.push(
        <View key={lineIndex} style={{ flexDirection: "row", marginBottom: 4 }}>
          <Text style={{ color: textColor, marginRight: 8, fontSize: 16 }}>
            •
          </Text>
          <Text
            style={{
              color: textColor,
              flex: 1,
              fontSize: 16,
              fontFamily: "PoppinsRegular",
            }}
          >
            {formatted}
          </Text>
        </View>
      );
    } else {
      const formatted = ParseInlineFormatting(line, { textColor, linkColor });
      elements.push(
        <Text
          key={lineIndex}
          style={{
            color: textColor,
            fontSize: 16,
            marginBottom: 4,
            fontFamily: "PoppinsRegular",
          }}
        >
          {formatted}
        </Text>
      );
    }
  });

  return <>{elements}</>;
};
