---
title: '代码块写法速查:标题、高亮、Diff 与行号'
description: '本站代码块支持文件名、行高亮、diff、聚焦、行号、折行和亮暗双主题。'
pubDate: 2026-12-02T03:50:00.000Z
tags: ['coding']
---

本站代码块跟随站点主题自动切换亮/暗配色,右上角可复制、折行。

## 文件名与行高亮

```ts title="src/utils/greet.ts" {2,4-5}
export function greet(name: string) {
  const prefix = 'Hello';
  const suffix = '!';
  const message = `${prefix}, ${name}${suffix}`;
  return message;
}
```

## 行号

```python title="main.py" showLineNumbers
def fib(n: int) -> int:
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))
```

## Diff

```js title="config.js"
const config = {
  port: 3000, // [!code --]
  port: 8080, // [!code ++]
  debug: true,
};
```

## 聚焦

```go
func main() {
	fmt.Println("noise")
	fmt.Println("focus here") // [!code focus]
	fmt.Println("noise")
}
```

## 长行与折行

```bash
curl -X POST https://example.com/api/v1/some/really/long/endpoint/path -H 'Content-Type: application/json' -d '{"hello":"world","foo":"bar"}'
```

## 小结

行内代码如 `npm run build` 也做了暗色适配。

### 写法一览

使用 `title="..."`、`{1,3-5}`、`showLineNumbers` 与注释标记。
