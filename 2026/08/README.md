Awesome day. Probably my favorite non-spatial puzzle of the year so far.

I spent more time than I should have pursuing what I should have known was impossible. But then I had an epiphany about using pointers! I only need to know the characters of the answer, and everything else can just be a reference to where to find the character. Follow the pointers for each character (remembering to reverse the offset), and it eventually leads back to the seed, and there's the real character.

Despite there being over _14 million pointers_, each character in the answer only has to follow them to a depth of 6 or less to get to the real character! Amazing. Still, finding the next pointer takes time. The whole answer takes about 1-2 seconds to run. I could optimize by making the pointer search smarter, but I don't feel the need.
