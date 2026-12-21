---
layout: 'blog.njk'
title: Scam Alert! Advisory Panel Position
description: A fake advisory panel offer sent through an impersonated LinkedIn recruiter account.
tags: blog
date: 2026-12-21
---

# Scam Alert! Advisory Panel Position

For a while, I had my LinkedIn status set to show I was open to work. Then on Tuesday, December 15, 2026, someone messaged me
to offer me a position on an advisory panel at an overseas fintech company. The company was legitimate and had been operating
for over a decade. The message came from a senior recruiter's account with a verified badge on LinkedIn.

Yet something was odd. The account's message somehow included a Google Sites link to the job description and described
the offer as confidential. I wondered whether the real recruiter was actually the person behind the account. If the offer was
confidential, why the person didn't send it via email? I asked, but I never got any reply.

I'm writing this to share how I almost got scammed and the trick they used.

> _**Disclaimer:** The person's LinkedIn account was impersonated, and this post is not meant to roast the person who owns it but to
> raise awareness about checking and verifying job offers we receive on LinkedIn, even when it comes from a legitimate account.
> I tried to contact the recruiter for clarification, but it seems the account has been deactivated or hidden._

## You've Got A Message!

When I signed in to LinkedIn, I got a message like this:

![LinkedIn message from Lior Flint with a "Verified recruiter" badge and shield icon, offering a compensated advisory panel role at Adyen](/images/scam-alert-advisory-panel-position/a-message.png "Figure 1. A message to offer advisory panel position")

I'd never heard of an advisory panel before, or a company named Adyen. It turned out to be a legitimate fintech company
[founded](https://www.adyen.com/about) in Amsterdam. The offer seemed interesting to me since my background included building
a blockchain-based payment service. I also noticed the badge "Verified recruiter" under her role name and the shield icon
beside the account's name, indicating it was a verified account. These two were enough to lower my skepticism.
Until I read the rest of the paragraph.

![Continuation of Lior Flint's LinkedIn message detailing payment options and a share.google link to book a 30-minute Google Meet call.](/images/scam-alert-advisory-panel-position/a-link-in-message.png "Figure 2. Continuation of message")

I stopped reading right when I saw a link `share.google`. That didn't look right. I had never seen a company use a Google link
like that to post a job offer. It should be a job portal or their own official domain. My skepticism rose again.
I felt like this could be a scam. Hence I decided to open a new 'Guest Mode' window to paste the link, just to find out what
was actually inside. Playing amateur detective, I guess.

![Google Sites page in Guest mode titled "Paid advisory panel." with Adyen branding, "Confidential" labels, role details, and a "Register Interest" button.](/images/scam-alert-advisory-panel-position/job-description-website.png "Figure 3. A job offering hosted on a Google Sites page")

The link took me to a Google Sites page containing the job description. For a company as big and tech-savvy as Adyen,
that was unexpected. They had their own career page on their domain and used an official job portal.

The word _'confidential'_ in the corners of the page also increased my doubt. If the offer was confidential, why didn't they just
send it through an official email address? Before going further, I returned to the account to confirm if the message was sent by
the real recruiter who owned the account.

## Are You Real?

I checked the profile. The person was based in the San Francisco Bay Area and had graduated from the University of California,
Los Angeles. The "About" section was simple and straightforward. It also had many connections.

![Lior Flint's LinkedIn profile showing a verified shield icon, Senior Recruiter at Adyen, UCLA, 500+ connections, and a brief About section.](/images/scam-alert-advisory-panel-position/linkedin-profile-cropped.png "Figure 4. Recruiter LinkedIn Profile")

I scrolled down to find out the person's experience and it looked much cooler than mine.

![Lior Flint's LinkedIn Experience section listing roles at Adyen, Gates Foundation, Amazon, and Flique Editorial.](/images/scam-alert-advisory-panel-position/linkedin-experience-profile.png "Figure 5. LinkedIn Profile Experience")

As I kept scrolling down beyond the experience section, what surprised me was that the account had a LinkedIn certificate.
I thought this could be just a fake one, like a PDF or uploaded image.

![LinkedIn Learning Certificate of Completion for Lior Flint in "Project Management Foundations: Requirements," dated November 21, 2022.](/images/scam-alert-advisory-panel-position/linkedin-certificate.png "Figure 6. LinkedIn Certificate")

It was a legitimate certificate and I verified that the LinkedIn URL pointed to it. The completion date also showed that it
had been issued a few years earlier.

Besides that, I also looked into the account posts, trying to find patterns in the older posts that could convince me that this
account belonged to a real person and a legitimate recruiter.

![Lior Flint's LinkedIn activity feed showing past hiring posts from 6 to 7 months ago, each linking to job-boards.greenhouse.io.](/images/scam-alert-advisory-panel-position/account-posts.png "Figure 7. Old Posts")

I stumbled into these posts. Hiring announcements. The posts had a consistent pattern: the recruiter used `greenhouse.io`
to recruit talents. There was also a timeline gap between announcements. I visited the company career [page](https://careers.adyen.com/)
and tried to click on some of the job openings. All of them pointed to `greenhouse.io`. I asked an AI agent to check each
of the job openings and visit the links. It told me Adyen was using Greenhouse as its recruitment tool provider, which was
also [stated](https://www.adyen.com/policies-and-disclaimer/applicant-privacy-notice#:~:text=recruitment%20tool%20provider-,Greenhouse,-(who%20has%20access)
in its privacy notice. If this was the case, then why did the account all of a sudden offer a job where the details were hosted on
a Google Sites page?

![Adyen's applicant privacy notice under "When you provide DEI Information to us," with "Greenhouse" highlighted as its recruitment tool provider.](/images/scam-alert-advisory-panel-position/applicant-privacy-notice.png "Figure 8. Snippet of Adyen Hiring Privacy Notice")

From that moment on, my suspicioun was that this account could be misused.

## Getting Curious

I went back to the job description on Google Sites, not because I was interested, but just curious how this hiring operation
worked.

After clicking the 'Register Interest' button as shown on Figure 3, it asked me to fill out a form with my identity, email and LinkedIn
profile URL.

![Google Sites "Advisory panel" form asking for full name, email address, and LinkedIn profile URL, with two checkboxes and a "Next: Schedule Meeting" button.](/images/scam-alert-advisory-panel-position/input-identity.png "Figure 9. Identity Form")

I no longer had any interest in putting my details there, so I just used random two letters as the name, an invalid email, and the
recruiter's LinkedIn URL.

![Confirmation screen on the Google Sites "Advisory panel" page reading "Details received" with a "Next: Schedule Meeting" button.](/images/scam-alert-advisory-panel-position/after-submitting-identity.png "Figure 10. After Submitting Identity")

Oh, it worked? Well, that's a relief. Alright, let's see what happens if I click the button.

![Google Sites page at sites.google.com imitating Google Meet, featuring the Google Meet logo, video-call image, and a "Schedule the meeting" button.](/images/scam-alert-advisory-panel-position/google-meet-clone.png "Figure 11. Google Meet Clone")

Hold on, was this Google Meet? I kept glancing between the URL and the logo. The Google Meet hostname should be `meet.google.com`
yet this site's hostname was `sites.google.com`. What was interesting here was that the embedded photo was exactly the same as
the one used in real Google Meet. It used a visual cue to show its legitimacy. Yet while one is real, the other was just
a Google Sites page imitating Google Meet.

After staring at the cloning page for a while, I clicked the button to schedule a meeting.

![Fake Google Meet scheduling calendar on Google Sites with Friday, December 25, 2026 at 10:00 AM (America/New_York) selected.](/images/scam-alert-advisory-panel-position/setup-schedule.png "Figure 12. Setup Meeting Schedule")

I didn't know if this was the flow in real Google Meet. It had been a while since I had used Google Meet. The last time I used
it, the scheduling was always done using Google Calendar and the UI wasn't exactly like this. So on a whim, I chose Christmas
as the best time to have a serious job interview. Just to look busy, I hope.

![Fake Google Meet "Enter Details" form on Google Sites asking for full name, email, phone number, and optional notes for a 30-minute call.](/images/scam-alert-advisory-panel-position/google-meet-identity-form.png "Figure 13. Google Meet Clone Identity Form")

After choosing the interview date, I was faced with another form asking for my identity, email address, phone number, and
additional notes.

I admitted this was redundant. I had already filled it in before. Except this one asked for a phone number, which is quite
alarming since it may be used to send an MFA code.

So I stopped exploring at this point. I had no more interest in clicking around. Instead, I replied in the chat by asking if
the offer could be sent through email. So I could tell from the email address whether it was legitimate.

After a while, I went back exploring the Adyen career page and found in their FAQ [page](https://careers.adyen.com/faqs)
which mentioned they were using Zoom to do interview.

![Adyen Careers FAQ stating that interviews use phone, Zoom, or in-person meetings, emails come only from @adyen.com, and no payment is ever requested.](/images/scam-alert-advisory-panel-position/adyen-career-faq.png "Figure 14. Snippet of Adyen FAQ Career Page")

## Revelation

Around Friday, December 18, 2026, If I remembered correctly, I went back to LinkedIn to check for any new messages. I didn't
get any reply. So I looked at the account's posts again to see if there was any news. It turned out my suspicion was confirmed.

![LinkedIn post from Lior Flint warning her network to disregard advisory panel messages and stating that someone is impersonating her online.](/images/scam-alert-advisory-panel-position/announcement.png "Figure 15. Clarification Post from Recruiter Account")

The owner stated:

> _"Hi LinkedIn network - If you recently received a message from me inviting you to join an advisory panel, please disregard it._
> _Do not click any links or share personal information. It’s come to my attention that **someone is impersonating me online.**"_

That was quite unfortunate. I wanted to know how it could happen and when she first noticed it, yet the account seemed to be
unreachable when I was writing this.

Anyway, I was thankful that the owner noticed it and posted a clarification. It cleared up any suspicion. Apparently,
I wasn't the only one. Some people posted comments sharing their screenshots and told her about their experiences.

## Lessons

This is not my first time encountering a job scam. Even when I was not open to work, I kept getting messages on LinkedIn about
job offers related to blockchain. However, what was different this time was that the role was not specifically about blockchain.

Since then, I have always been skeptical when someone I didn't know suddenly offered me a job. Sometimes they approached me
by asking to connect with me before sending me a message. This happened after I ignored a request for weeks and then accepted
it. The account then suddenly sent me a message asking for my expertise on a project.

Here are the lessons I take from this experience:

1. **Verify the offer through the company's official recruitment channel.** Do not rely only on the link sent in the message.
Find the company's career page yourself and use its official application or contact process to verify the role. In my case,
Adyen's career page and privacy notice showed that the company used Greenhouse, while this offer asked me to continue through
Google Sites.

2. **A legitimate account does not always mean a legitimate offer.** The profile, certificate, and old posts made the recruiter's
account convincing, but those facts did not prove who was sending the current message. Looking at someone's history can give us
clues, but it should not be the only way we verify an offer.

3. **Pay attention when the recruitment process does not match the company's usual process.** A confidential role or an overseas
position is not automatically a scam. But when an unexpected link and an unusual process appear together, slow down and ask
more questions.

4. **Use email as an additional check, not the only check.** It should be normal to ask for the offer to be sent from an official
company email. It can help us notice something odd. But we should still verify the role through the company's own career page or
official job portal.

More guides to help us staying sharp when considering job offers can be found [here](https://unemployment.vidol.gov/wp-content/uploads/Employment-Scams.pdf).
