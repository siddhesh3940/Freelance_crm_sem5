import { NextRequest, NextResponse } from 'next/server'



function getResponse(message: string): string {
  const lowerMessage = message.toLowerCase().trim()
  
  // Greetings
  if (lowerMessage.match(/^(hello|hi|hey|good morning|good afternoon|good evening)$/)) {
    return "Hello! I'm your AI assistant. I can help you with questions, explanations, advice, and more. What would you like to know?"
  }
  
  // Programming questions
  if (lowerMessage.includes('javascript') || lowerMessage.includes('js')) {
    return "JavaScript is a versatile programming language used for web development. It can run in browsers and servers (Node.js). What specific aspect of JavaScript would you like to know about?"
  }
  
  if (lowerMessage.includes('python')) {
    return "Python is a popular programming language known for its simplicity and readability. It's great for beginners and used in web development, data science, AI, and automation. What would you like to know about Python?"
  }
  
  if (lowerMessage.includes('react') || lowerMessage.includes('nextjs')) {
    return "React is a JavaScript library for building user interfaces, and Next.js is a React framework that adds features like server-side rendering. They're great for modern web development. What specific question do you have?"
  }
  
  // General knowledge
  if (lowerMessage.includes('what is') && lowerMessage.includes('ai')) {
    return "AI (Artificial Intelligence) refers to computer systems that can perform tasks typically requiring human intelligence, like understanding language, recognizing patterns, and making decisions. I'm an example of AI designed to help answer questions and assist with various tasks."
  }
  
  if (lowerMessage.includes('how to learn') || lowerMessage.includes('how do i learn')) {
    return "Great question! Here are some effective learning strategies:\n• Start with the basics and build gradually\n• Practice regularly and consistently\n• Learn by doing - build projects\n• Join communities and ask questions\n• Use multiple resources (books, videos, tutorials)\n\nWhat subject are you interested in learning?"
  }
  
  // Math and calculations
  if (lowerMessage.includes('calculate') || lowerMessage.includes('math')) {
    return "I can help with basic math concepts and explanations! For complex calculations, I'd recommend using a calculator or math software. What math topic would you like help with?"
  }
  
  // Technology
  if (lowerMessage.includes('computer') || lowerMessage.includes('technology')) {
    return "Technology is constantly evolving! I can help explain various tech concepts, programming languages, software development, and digital tools. What specific technology topic interests you?"
  }
  
  // Business and productivity
  if (lowerMessage.includes('productivity') || lowerMessage.includes('efficient')) {
    return "Here are some productivity tips:\n• Prioritize important tasks first\n• Break large tasks into smaller steps\n• Use time-blocking techniques\n• Minimize distractions\n• Take regular breaks\n\nWhat specific area of productivity would you like to improve?"
  }
  
  // Creative topics
  if (lowerMessage.includes('creative') || lowerMessage.includes('design')) {
    return "Creativity involves generating new ideas and solutions! Whether it's graphic design, writing, problem-solving, or artistic expression, creativity can be developed through practice and exploration. What creative area interests you?"
  }
  
  // Help and capabilities
  if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    return "I can help you with:\n• Answering questions on various topics\n• Explaining concepts and ideas\n• Providing advice and suggestions\n• Helping with problem-solving\n• Discussing technology, programming, and more\n\nWhat would you like assistance with?"
  }
  
  // Default response with attempt to be helpful
  if (lowerMessage.includes('?')) {
    return "That's an interesting question! While I may not have all the specific details, I'd be happy to help you think through it or point you in the right direction. Could you provide a bit more context about what you're trying to understand or accomplish?"
  }
  
  return "I'd be happy to help you with that! Could you provide a bit more detail or ask a specific question? I can assist with explanations, advice, problem-solving, and discussions on many topics."
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ 
        content: "Hello! I'm your AI assistant. I can help answer questions, explain concepts, provide advice, and assist with various topics. What would you like to know?" 
      })
    }

    console.log('Received message:', message)
    console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY)

    // Try Gemini API
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai')
      const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyBzgg-F3nNwuZC8529rGV_ebJOKRbH8Nl0'
      console.log('Using Gemini API key:', apiKey.substring(0, 10) + '...')
      
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' })
      
      const prompt = `You are a helpful AI assistant. Answer the following question in a friendly and informative way: ${message}`
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      const content = response.text()
      
      if (content) {
        console.log('Gemini response:', content)
        return NextResponse.json({ content })
      }
    } catch (error) {
      console.error('Gemini error details:', error)
    }

    // Use fallback responses
    const content = getResponse(message)
    console.log('Fallback response:', content)
    return NextResponse.json({ content })

  } catch (error) {
    console.error('Chat error:', error)
    const fallbackContent = getResponse(message)
    return NextResponse.json({ content: fallbackContent })
  }
}