import { save, rides, team, seats, persist, stageName, pick } from './progression'

const greetings = {
  Kevin: [
    'Can I bring my emotional support cinder block?',
    'Spot me? I’m going to bench the sofa.',
    'I put the heavy stuff on top. For safety.',
  ],
  Bob: [
    'The Wi-Fi password is on the bottom of the building.',
    'I’m running diagnostics. The little dinosaur just cleared nine cactuses.',
    'Have you seen my spare keyboard? My toast is stuck in it.',
  ],
  Jimmy: [
    'The ride passed inspection. I inspected it myself.',
    'Good news. The parking brake definitely works. Can you help me turn it off?',
    'Do we need all four wheels today?',
  ],
  Dave: [
    'Is this a safe house? How safe? On a scale from one to basement?',
    'I found a quieter hiding spot. Please knock before recycling.',
    'Did you hear that? Oh. My knees.',
  ],
  Steve: [
    'The plan has three steps. One, arrive. Three, celebrate.',
    'I’ve called this meeting to find out who called this meeting.',
    'We need a code name for our code names.',
  ],
}
const advice = {
  Kevin: [
    'Take the bags first. Gold looks heavier but pays less. I checked with both arms.',
    'Press F while carrying junk to throw it. Give me a heads-up this time.',
    'Open the vault and press 5. We’ll haul the loot while you get the ride ready.',
  ],
  Bob: [
    'Give me time at the laptop. It speeds up our group guesses.',
    'Pick an answer while we argue. The bank timer keeps ticking through the discussion.',
    'Even unanimous answers can be wrong. Once the lock rejects a guess we’ll double-check it.',
  ],
  Jimmy: [
    'A blue shield blocks shots and drops a wall in our lane. Orange barriers still wreck us.',
    'Load at least one bag and press G beside the ride. We don’t need to wait for the cops.',
    'Assign me and I’ll drive. You handle the foam cannon. Bench me if you want the wheel.',
  ],
  Dave: [
    'The cleaner outfit helps on slippery floors. I wear two.',
    'The employee outfit keeps staff calm until someone causes trouble or opens the vault.',
    'Stay beside the loaded ride with empty hands when the clock runs out. I’m already there emotionally.',
  ],
  Steve: [
    'Bring me and I’ll start the vault discussion. You can answer whenever you like.',
    'Use the planning table to switch between the service lock and the vault door.',
    'A new order cancels the previous one. Especially the disco. We checked.',
  ],
}
const stories = {
  Kevin: [
    'I trained all week. Lifted a whole bag. Turns out it was Dave.',
    'I held a door for an old lady. She was three streets away by the time I put it back.',
    'My gym asked me to return the weights. I thought they were prizes.',
    'I once carried the entire team. Nobody told me we had already parked.',
  ],
  Bob: [
    'My résumé says I know Windows. I can open most of them.',
    'I won a typing contest by sitting on the space bar. They measure distance here.',
    'The printer said it was out of cyan. I told Dave. He called a plumber.',
    'I plugged a mouse into the projector. The whole casino watched me lose at solitaire.',
  ],
  Jimmy: [
    'I parked on level three. There are two levels.',
    'My first driving instructor said take the next left. He still sends me postcards from that roundabout.',
    'The parking meter ate my last coin. So I waited for it to give me a ride.',
    'I spent an hour chasing our van. It was the reflection in the bus window.',
  ],
  Dave: [
    'The printer sneezed. I’ve been hiding here since Tuesday.',
    'I did a fire drill once. I’m still on the assembly point attendance sheet.',
    'I hid in a bin on wheels. Fastest getaway of my career.',
    'A rubber duck followed me home. Bob says it was stuck to my shoe. That’s worse.',
  ],
  Steve: [
    'I wrote the plan in invisible ink. Nobody has found it, including me.',
    'I got us into the museum for free. Turns out I was the exhibit.',
    'I once got a standing ovation for a speech. Kevin had taken all the chairs.',
    'I requested a bigger team. Kevin printed our photo at twice the size.',
  ],
}
function tip(name) {
  const ride = rides[save.ride][0],
    open = seats() - team().length
  if (name === 'Jimmy')
    return seats()
      ? ride + ' has ' + seats() + ' passenger seats. Mine better face forward.'
      : 'The cart only holds two pieces of loot. Save for the bike if you want company.'
  if (name === 'Steve')
    return open
      ? 'We have ' +
          open +
          ' empty seat' +
          (open === 1 ? '' : 's') +
          '. Fill them in Crew before the next job.'
      : 'I’ve circled ' + stageName(save.index) + ' on the map. Probably the right map.'
  if (name === 'Bob')
    return save.bonusFrom
      ? 'We’ve got two minutes in the bank. That’s enough for at least one software update.'
      : 'Finish a side quest here to put an extra minute on the bank clock.'
  if (name === 'Kevin')
    return save.tool === 0
      ? 'The air horn blasts junk out of your way. I do that with my elbows.'
      : 'You can pick a fallen teammate up with E. I like to ask which way is up first.'
  return save.errand
    ? 'Follow the green arrow for ' +
        save.errand.name +
        '’s job. I’ll be right behind you. Several rooms behind.'
    : 'Finish a side quest and the extra minute stays through retries. Believe me, I checked.'
}
// Each topic has its own saved shuffle bag, including across hideout visits.
export function chatLine(name, topic) {
  const list = topic === 1 ? [...advice[name], tip(name)] : topic === 2 ? stories[name] : greetings[name]
  const key = name + topic
  const deck = (save.conversations[key] ??= { left: [] })
  if (!deck.left.length) deck.left = list.map((_, i) => i)
  const i = pick(deck.left.filter((n) => n !== deck.last))
  deck.left = deck.left.filter((n) => n !== i)
  deck.last = i
  persist()
  return list[i]
}
