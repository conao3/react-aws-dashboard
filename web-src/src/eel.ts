type EelResponse = () => Promise<unknown>

interface Eel {
  hello_world: () => EelResponse
  get_greeting: (name: string) => EelResponse
}

declare global {
  interface Window {
    eel?: Eel
  }
}

function getBridge(): Eel | undefined {
  const bridge = typeof window === 'undefined' ? undefined : window.eel
  if (
    typeof bridge?.hello_world === 'function'
    && typeof bridge.get_greeting === 'function'
  ) {
    return bridge
  }
}

export function hasBackend(): boolean {
  return getBridge() !== undefined
}

function requireBridge(): Eel {
  const bridge = getBridge()
  if (!bridge) {
    throw new Error('The Python backend is not available.')
  }
  return bridge
}

async function awaitResponse(response: EelResponse): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      response(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('The Python backend did not respond.')), 4000)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}

export async function logHello(): Promise<void> {
  await awaitResponse(requireBridge().hello_world())
}

export async function getGreeting(name: string): Promise<string> {
  const greeting = await awaitResponse(requireBridge().get_greeting(name))
  if (typeof greeting !== 'string') {
    throw new Error('The Python backend returned an invalid greeting.')
  }
  return greeting
}
