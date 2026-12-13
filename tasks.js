export const suites = [
  {
    id: 'OD', name: 'Observe', summary: 'Watch a moving object to decide where or when to intervene.',
    tasks: [
      {
        name: 'Ramp catch',
        question: 'Where will the ball leave the ramp?',
        clues: [
          'Follow the large ball along the upper ramp. Move the tray to meet it just beyond the edge.',
          'A small ball drops through the gap to the lower ramp. Its size changes which exit the robot needs to cover.',
          'The smaller tray leaves less room for error. Watch which ramp the ball follows, then judge where it will cross the tray’s height.'
        ]
      },
      {
        name: 'Pendulum release',
        question: 'The ball swings through the same spot twice. Which way is it going?',
        clues: [
          'The ball keeps moving in the direction of its swing when released. Its first landing has to be inside the target.',
          'The smaller target narrows the time window. A ball that rolls in after landing outside misses the mark.',
          'A button releases the ball. The direction and speed of the swing at that moment determine where it lands.'
        ]
      },
      {
        name: 'One-bounce catch',
        question: 'Can the robot catch the ball on its way down after exactly one bounce?',
        clues: [
          'The ball crosses the catching height twice. Wait for the downward crossing and hold it steady on the paddle.',
          'A tilted board sends the ball sideways. Its rising path hints at where the paddle needs to be when the ball comes down.',
          'The paddle is smaller. A slight error in the predicted crossing point can send the ball over the edge.'
        ]
      },
      {
        name: 'Moving tray drop',
        question: 'Where will the tray be by the time the ball reaches it?',
        clues: [
          'The tray keeps moving while the ball falls. Release early enough for the two to meet near the end of the track.',
          'A smaller tray gives the robot less time. Both the tray’s speed and the ball’s fall time matter.',
          'Covers block the ends of the track. Move the ball above the open middle and time the drop for the passing tray.'
        ]
      },
      {
        name: 'Moving gate',
        question: 'Will the opening still be clear when the ball gets there?',
        clues: [
          'Follow the bar across the opening. The ball needs time to travel along the belt after the robot lets go.',
          'The gap is only 10 mm wider than the ball. The entire ball has to clear the opening before the bar returns.',
          'The robot starts the belt with a button. The motion of the bar tells it when to start the journey.'
        ]
      }
    ]
  },
  {
    id: 'PD', name: 'Probe', summary: 'Test an object to discover a property its appearance may hide.',
    tasks: [
      {
        name: 'Friction sorting',
        question: 'Which block will stop first after a similar push?',
        clues: [
          'Give three blocks similar starting speeds. The one that slides the shortest distance has the most friction.',
          'Five blocks start in different places. Compare the distance each travels from its own starting point.',
          'Two blocks behave differently. Decide whether each slides farther or stops sooner than the others, then sort them.'
        ]
      },
      {
        name: 'Size comparison',
        question: 'What can the gripper measure as it picks up a ball?',
        clues: [
          'The fingers stop farther apart on a larger ball. Compare their opening with the opening around the reference ball.',
          'The reference ball is gone. Repeated grasps reveal which size is common across the group.',
          'Two of six balls differ from the common size. Both can be larger, or both can be smaller.'
        ]
      },
      {
        name: 'Spring stiffness',
        question: 'Two springs carry the same load. Which one is stiffer?',
        clues: [
          'Place equal weights on the springs. The spring that compresses less is stiffer.',
          'One weight has to do both tests. Remember the first spring’s response while loading the second.',
          'Test three springs under equal loads, then press their buttons in order from stiffest to softest.'
        ]
      },
      {
        name: 'Ball weighing',
        question: 'The balls look alike. Which one is lighter?',
        clues: [
          'Place one ball on each scale. The platform that sinks less carries the lighter ball.',
          'Both balls share a scale. Remember how far the platform sank each time and which ball caused each reading.',
          'Weigh all three balls. Put the heaviest in the nearest bin and the lightest in the farthest one.'
        ]
      },
      {
        name: 'Hidden depth',
        question: 'How deep is a container when you can’t see the bottom?',
        clues: [
          'Lower equal rods until both touch bottom. Less rod sticks out of the deeper container.',
          'Use the same rod twice. Compare how much was visible each time, then leave it in front of the deeper container.',
          'Probe all three containers. Match the readings to the containers and arrange them from shallowest to deepest.'
        ]
      }
    ]
  },
  {
    id: 'SD', name: 'Simulate', summary: 'Imagine how each possible action would change the ball’s path.',
    tasks: [
      {
        name: 'Ramp placement',
        question: 'Can a single ramp connect the incoming ball to the tray?',
        clues: [
          'Slide the ramp along the line between the fixed slope and the tray. Both ends need to line up with the ball’s path.',
          'The ramp can start at an angle. Its entrance must receive the ball and its exit must send it toward the tray.',
          'A block can interfere with the ramp or with the future path of the ball. Decide what needs moving before setting the ramp.'
        ]
      },
      {
        name: 'Bank shot',
        question: 'With the straight path blocked, where should the ball rebound?',
        clues: [
          'The board is fixed. Choose a direction and a speed that carry the ball around the obstacle and into the hole.',
          'Turn the board and the outgoing path changes. The board angle and the shot have to work together.',
          'Two adjustable boards open up several possible routes. Any route that takes the ball around the obstacle and into the hole can work.'
        ]
      },
      {
        name: 'Guided drop',
        question: 'Which slope will send the ball onto the pad?',
        clues: [
          'Set the ramp angle before releasing the ball. Think about the direction it will take as it leaves the edge.',
          'The release height and the position of the pad have changed. How should the ramp angle change with them?',
          'The ball has to touch the upper ramp, then the lower one. The first slope decides how the ball enters the second.'
        ]
      },
      {
        name: 'Rebound boards',
        question: 'How does moving the board change where the ball lands?',
        clues: [
          'The tilt stays fixed. Sliding the board changes where the ball makes contact and begins its rebound.',
          'Both position and tilt can change. Pick a contact point and an angle that send the ball toward the pad.',
          'The ball must bounce once on blue, once on brown, then return to a pad behind the first board.'
        ]
      },
      {
        name: 'Elastic launch',
        question: 'How far and in which direction should the robot pull?',
        clues: [
          'The target moves along the launch line. Adjust the pull distance so the ball comes to rest inside it.',
          'A smaller target sits off to one side. The robot has to choose both direction and pull distance.',
          'The entire ball must pass through a window on its way to the target. A successful launch has to satisfy both constraints.'
        ]
      }
    ]
  }
];
