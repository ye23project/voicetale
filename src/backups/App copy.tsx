import { useState, useRef, useEffect } from 'react'

document.querySelector('.fruit-input')
document.getElementById('fruit-input')

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fruits, setFruits] = useState<string[]>(['사과', '바나나', '체리'])
  const [fruitName, setFruitName] = useState('')
  //onst fruits = ['사과', '바나나', '체리']
  const fruitCount = getFruitCount(fruits)

  // useEffect(실행할함수, 의존성배열
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function getFruitCount(fruits: readonly string[]) {
    return fruits.length
  }

  function addFruit() {
    setFruits([fruitName, ...fruits])
    setFruitName('')
  }
  return (
    <>
      <input
        ref={inputRef}
        type="text"
        value={fruitName}
        onChange={event => {
          setFruitName(event.target.value)
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return
          if (event.key == 'Enter') {
            addFruit()
          }
        }}
      />
      <button
        onClick={() => {
          setFruits([fruitName, ...fruits])
          setFruitName('')
        }}>
        추가
      </button>
      <div>{fruitCount}개</div>
      <ul>
        {fruits.map((fruit, index) => (
          <li key={index}>{fruit}</li>
        ))}
      </ul>
    </>
  )
}
