var Utils = function Utils(){
  var utils = this;

  // --> AJAX 
  /**
   * 
   * @param  {String}  url          
   * @param  {Object}  params      
   * @param  {Boolean} autoResponse 
   * @return {Promise}              
   */
  utils.request = function(url = "", params = {method: "GET"}, autoResponse = true){
    return new Promise(async function(resolve,reject){
      if(url == ""){
        url = window.location.href;
        params.method = "POST";
      }
      var request_params = {
        method: params.method ? params.method : 'GET',
        mode:   params.mode   ? params.mode   : 'same-origin',
        cache:  params.cache  ? params.mode   : 'no-cache',
      };
      if (params.hasOwnProperty('data')) {
        let request_body = new FormData();
        for(var i in params.data) {
          if (typeof params.data[i] == 'object' || typeof params.data[i] == 'array'){
            // console.log(params.data[i],utils.flattenObj(params.data[i],i));
            let flat = utils.flattenObj(params.data[i],i);
            for(var f in flat) { // console.log('flattening loop');
              request_body.append(f, flat[f]);
            }
          } else{
            request_body.append(i, params.data[i]);
          }
        }
        request_params.body = request_body; 
      }

      const headers = new Headers();
      headers.append('X-Requested-With','XMLHttpRequest');
      if (params.hasOwnProperty('headers')) {
        for(var h in params.headers)
          headers.append(h,params.headers[h]);
      }
      request_params.headers = headers;

      // console.log(url);
      // console.log(request_params);

      const request = await fetch(url, request_params);
      const contentType = request.headers.get('content-type');
      if (new RegExp(/^2[\d][\d]/mg).test(request.status)) {
        if (autoResponse) {
          if (contentType.includes('text/html')) {
            // console.log('returning text');
            resolve(request.text());
          }
          if (contentType.includes('application/json')) {
            // console.log('returning json');
            resolve(request.json());
          }
        } else {
          resolve(request);
        }
      } else {
        let msg='';
        if (contentType.includes('text/html')) 
          msg = await request.text().then(r=>{return r });
        else 
          msg = request.statusText!=""? request.statusText:
            (fw.labels.errors[request.status]?fw.labels.errors[request.status][fw.lang]:"");
        reject({
          'status': 'error',
          'statusCode': request.status,
          'msg': msg,
        });
      }
    });
  };


  // --> UTILS
  utils.invertColor = function invertColor(hex, bw) {
    if (hex.indexOf('#') === 0) {
        hex = hex.slice(1);
    }
    // convert 3-digit hex to 6-digits.
    if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length !== 6) {
        throw new Error('Invalid HEX color.');
    }
    var r = parseInt(hex.slice(0, 2), 16),
        g = parseInt(hex.slice(2, 4), 16),
        b = parseInt(hex.slice(4, 6), 16);
    if (bw) {
        // https://stackoverflow.com/a/3943023/112731
        return (r * 0.299 + g * 0.587 + b * 0.114) > 186
            ? '#000000'
            : '#FFFFFF';
    }
    // invert color components
    r = (255 - r).toString(16);
    g = (255 - g).toString(16);
    b = (255 - b).toString(16);
    // pad each with zeros and return
    return "#" + utils.padZero(r) + utils.padZero(g) + utils.padZero(b);
  }

  utils.padZero = function padZero(str, len) {
    len = len || 2;
    var zeros = new Array(len).join('0');
    return (zeros + str).slice(-len);
  }

  utils.stringToColor = function(strText){
    strText = strText.replace(/\s+/g, '');
    strText = strText.replace(/[^a-zA-Z 0-9]+/g, '');
    var lengthC = strText.length; //length of the string
    var amount = Math.ceil(lengthC/3); //Determine length of the 3 parts that will define R, G, and B
    var add = amount*3 - lengthC; //Determine how many characters need to be added to reach the length needed
    if(strText.length > add) //if the string is longer than the number of characters to be added (if length != 1, basically)
        strText+=strText.substring(0, add); //x is the number of characters to be added, takes x characters from the start of the string and adds them to the end.
    else { //if length == 1, basically
        for(var i = 0; i < add; i++) {
            strText += strText.substring(0,1); //adds the first charecter until you have enough charecters
        }
    }
    var red36 = strText.substring(0, amount); //splits the string into 3 sections of equal length
    var green36 = strText.substring(amount, amount*2);
    var blue36 = strText.substring(amount*2, amount*3);
    if(red36 == '')
        red36 = '0';
    if(green36 =='')
        green36 = '0';
    if(blue36 == '')
        blue36 = '0';
    var red = parseInt(red36,36); //Turns the numbers from base-36 to base-10 (decimal)
    var green = parseInt(green36,36);
    var blue = parseInt(blue36,36);
    var max = Math.pow(36,amount)-1; // calculates the maximum possible value for a base-36 number of the length that each of the sections is
    if(max == 0)
        max = 1;
    var red16 = Math.round((red/max)*255).toString(16); //scales each value down to fit between 0 and 255, then converts them to base-16 (hexadecimal)
    var green16 = Math.round((green/max)*255).toString(16);
    var blue16 = Math.round((blue/max)*255).toString(16);
    if(red16.length < 2) //makes sure all 3 parts are 2 digits long
        red16 = "0" + red16;
    if(green16.length < 2)
        green16 = "0" + green16;
    if(blue16.length < 2)
        blue16 = "0" + blue16;
    var color = "#"+red16+green16+blue16; //creates the color
    return color; //returns the color
  }

  /**
   * return true if the url provided lead to an image.
   * @param  {String}  url [description]
   * @return {Boolean}     [description]
   */
  utils.isImageUrl = function(url){
    return(url.match(/\.(jpeg|jpg|gif|png|JPG|JPEG|GIF|PNG)$/) != null);
  }

  /**
   * Build a string for css transforms, combining the existent properties of an element and the new string provided
   * @param  {jQuery} el  [can be a jQuery object or a Dom element]
   * @param  {String} str [expect a valid css transform string]
   * @return {String}
   */
  utils.mergeTransforms = function(el,str){
    try{el = el.get(0);} catch(e){}
    var strTransform = el.style.transform || $(el).css('content').replace(/"/g,'');
    var baseTransform = String(strTransform).split(' ');
    var targetTransform = str.split(' ');
    var objTransform = {};
    if(baseTransform[0] != "none"){
      $.each(baseTransform,function(index,value){
          var key = value.replace(/\((.+?)\)/,'');
          objTransform[key] = value.replace(key,'');
      });
    }
    $.each(targetTransform,function(index,value){
        var key = value.replace(/\((.+?)\)/,'');
        objTransform[key] = value.replace(key,'');
    });
    var strResult = '';
    $.each(objTransform,function(key,value){
        strResult += key+value+' ';
    })
    return strResult;
  }

  utils.mergeArrays = function(arr1,arr2){
    return [... new Set([...arr1,...arr2])];
  }
  
  /**
   * Copy the content of the element provided to the clipboard
   * @param  {DOM element} elem
   * @return {Boolean}
   */
  utils.copyToClipboard = function(elem,full=false) {
    // create hidden text element, if it doesn't already exist
    var targetId = "_hiddenCopyText_";
    var isInput = elem.tagName === "INPUT" || elem.tagName === "TEXTAREA";
    var origSelectionStart, origSelectionEnd;
    if (isInput) {
        // can just use the original source element for the selection and copy
        target = elem;
        origSelectionStart = elem.selectionStart;
        origSelectionEnd = elem.selectionEnd;
    } else {
        // must use a temporary form element for the selection and copy
        target = document.getElementById(targetId);
        if (!target) {
            var target = document.createElement("textarea");
            target.style.position = "fixed";
            target.style.left = "-9999px";
            target.style.top = "0";
            target.id = targetId;
            document.body.appendChild(target);
        }
        if(full)
          target.textContent = elem.outerHTML;
        else
          target.textContent = elem.textContent;
    }
    // select the content
    var currentFocus = document.activeElement;
    target.focus();
    target.setSelectionRange(0, target.value.length);

    // copy the selection
    var succeed;
    try {
        succeed = document.execCommand("copy");
    } catch(e) {
        succeed = false;
    }
    // restore original focus
    if (currentFocus && typeof currentFocus.focus === "function") {
        currentFocus.focus();
    }

    if (isInput) {
        // restore prior selection
        elem.setSelectionRange(origSelectionStart, origSelectionEnd);
    } else {
        // clear temporary content
        target.textContent = "";
    }
    return succeed;
  }

  /**
   * generate a unique ID based on the date and a random number
   * @return {String}
   */
  utils.uniqid = function() {
      var date = new Date();
      var components = [date.getYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds(), "-", Math.floor(Math.random() * (9999 - 1000) + 1000)];
      return components.join("");
  }


  /**
   * return a strict boolean of a given value, including a test on string "false" returning false
   * @param  {Any} value 
   * @return {Boolean}     
   */
  utils.booleanify = function(value){
    return value === 'true' ? true : value === 'false' ? false : !!value;
  }

  

  // --> OBJECT
  Object.defineProperty(DOMTokenList.prototype, 'fw__containsAny', {
    value: function(arrSearch){
      let haystack = this.values().toArray();
      for(var item of arrSearch){
          if (haystack.includes(item))
            return true, item;
      }
      return false;
    }
  })
  Object.defineProperty(Array.prototype, 'fw__containsAny', {
    value: function(arrSearch){
      let haystack = this;
      for(var item of arrSearch){
          if (haystack.includes(item))
            return true, item;
      }
      return false;
    }
  })


  /**
   * return an array of a function's parameters. Works only if the parameters don't have defaults values
   * @param  {Function} fn
   * @return {Array}
   */
  utils.getParameters = function(fn){
    var fnStr = fn.toString().replace(STRIP_COMMENTS, '');
    var result = fnStr.slice(fnStr.indexOf('(')+1, fnStr.indexOf(')')).match(ARGUMENT_NAMES);
    if(result === null)
       result = [];
    return result;
  };
  var STRIP_COMMENTS = /(\/\/.*$)|(\/\*[\s\S]*?\*\/)|(\s*=[^,\)]*(('(?:\\'|[^'\r\n])*')|("(?:\\"|[^"\r\n])*"))|(\s*=[^,\)]*))/mg;
  var ARGUMENT_NAMES = /([^\s,]+)/g;


  /**
   * return a flattened version of an Object. Keys are formatted to be used in a FormData object (see utils.request)
   * @param  {Object} obj    
   * @param  {string} parent
   * @param  {Object} res    
   */
  utils.flattenObj = function(obj, parent, res = {}){
    for(let key in obj){
      let propName = parent ? parent + '[' + key +']' : key;
      if(typeof obj[key] == 'object'){
        utils.flattenObj(obj[key], propName, res);
      } else {
        res[propName] = obj[key];
      }
    }
    return res;
  }

  /**
   * return an Object from an array of Objects that match a property and a specific value
   * @param  {Array of Objects} arrObj
   * @param  {String} property
   * @param  {[type]} value
   * @return {Object}
   */
  utils.getObjBy = function(arrObj,property,value){
    var items;
    if (Array.isArray(arrObj)) {
        items = arrObj.filter(function (obj) {
          // if(obj[property] instanceof jQuery && value instanceof jQuery)
            // return obj[property].is(value);
          // else
            return obj[property] == value;
        });
        if (items.length > 1) return items;else return items[0];
    } else if ((typeof arrObj === "undefined" ? "undefined" : typeof arrObj ) == "object") {
        items = utils.filterObj(arrObj, property, value);
        if (utils.getObjSize(items) > 1) return items;else return items[Object.keys(items)[0]];
    }
  }
  // utility function used by getObjBy - not intended to be used out of this context
  utils.filterObj = function (obj, property, value) {
      return Object.keys(obj).filter(function (key) {
          return obj[key][property] == value;
      }).reduce(function (res, key) {
          return res[key] = obj[key], res;
      }, {});
  };

  /**
   * return an array of method's names from an object
   * @param  {Object} obj
   * @return {Array}
   */
  utils.getObjMethods = function(obj){
    var res = [];
    for (var m in obj) {
      if (typeof obj[m] == "function")
          res.push(m);
    }
    return res;
  }

  /**
   * return true or false whether the object submitted has a key or not
   * @param  {Object}  obj
   * @param  {String}  key
   * @return {Boolean}
   */
  Object.hasKey = function(obj,key){
   if(Object.keys(obj).indexOf(key) != -1)
     return true;
   else
     return false;
  }

  /**
   * return the size of an Object
   * @param  {Object} obj
   * @return {Integer}
   */
  utils.getObjSize = function(obj){
    return Object.keys(obj).length;
  }

  /**
   * from an array of objects, return an object containing a set of grouped objects by properties values passed as parameters
   * @param  {Array of Objects} arrObj
   * @param  {Array of strings} arrOptions
   * @return {Object}
   */
  utils.groupByObj = function(arrObj, arrOptions){
    var results = {};
    $.each(arrObj, function (alias, value) {
        var strGroup = '';
        $.each(arrOptions, function (index, option) {
            if (index != 0) strGroup += ',';
            strGroup += value[option];
        });
        if (!results[strGroup]) results[strGroup] = {};
        results[strGroup][alias] = value;
    });
    return results;
  };

  /**
   * return a key of an object from a value
   * @param  {Object} obj
   * @param  {[type]} value
   * @return {String}
   */
  utils.getObjKeyByValue = function(obj,value){
    return Object.keys(obj).find(key => obj[key] === value);
  };

  /**
   * set a value inside an object, following a path represented by an array of keys
   * @param  {Object} obj
   * @param  {[type]} value
   * @return {String}
   */
  utils.setValueFromKeys = function(obj={}, keys=[], value){
    var tempObj = obj;
    for(var i = 0; i < keys.length; i++){
      if(i == keys.length - 1){
        tempObj[keys[i]] = value;
        return true;
      }
      if(!(keys[i] in tempObj)) return false;
      tempObj = tempObj[keys[i]];
    }
  }
  
  // --> STRING
  utils.capitalize = function(str){
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  utils.lowerize = function(str){
    return str.charAt(0).toLowerCase() + str.slice(1);
  }
  utils.normalize = function(str){
    return str.toLowerCase().replace(/ |\./g,'_');
  }
  utils.segmentStr = function(str, granularity = 'word', joiners = ["-"]){
    const segmenter = new Intl.Segmenter([], { granularity: granularity });
    const segmentedText = segmenter.segment(str);
    // const segments = [...segmentedText].filter(s => s.isWordLike).map(s => {s.segment});
    const segments = [...segmentedText];
    let final = [];
    for (let i = 0; i < segments.length; i++) {
      let current = segments[i];
      if (!current.isWordLike)
        continue;
      let word = current.segment;
      while(
        i + 2 < segments.length && 
        joiners.includes(segments[i + 1].segment) && 
        segments[i + 2].isWordLike 
      ){
        word += segments[i + 1].segment + segments[i + 2].segment;
        i += 2;
      }
      final.push(word)
    }
    return final;
  }
  
  // --> FRAMWAY
  utils.strToPascalCase = function(str){
    var className = '';
    let r = new RegExp(/[\s\-_\W]/g);
    for (var i in str.split(r)) {
      className += str.split(r)[i].charAt(0).toUpperCase() + str.split(r)[i].slice(1);
    }
    return className;
  }
  /** Deprecated */
  utils.getClassName = utils.strToPascalCase;

  utils.versionToInt = function(strVersion){
    return parseFloat(strVersion.replace('.','-').replace('.','').replace('-','.'));
  }
  
  // --> DOM
  /**
   * return a object containing the viewport width and height
   * @return {Object}
   */
  utils.getDimensions = function(){
    return {
      width: window.innerWidth,
      height: window.innerHeight,
    }
  };

  /**
   * return the viewport height without headers
   * @return {int}
   */
  utils.getViewportHeight = function(){
    var height = viewport.height;
    if(document.querySelector('.header') && document.querySelector('.header').component !== undefined)
        height -= (document.querySelector('.header').clientHeight || 0);
    if(document.querySelector('.topbar') && !document.querySelector('.topbar').closest('.header'))
      height -= (document.querySelector('.topbar').clientHeight || 0);
    return height;
  };

  /**
   * Wrap html into an iframe so its content, js and css doesn't bleed onto the main body. Append the iframe to the element provided.
   * @param  {Element} el   [Target element to append the iframe]
   * @param  {String}  html [Content inserted in the iframe]
   * @return {Element} iframe
   */
  utils.appendIsolatedHTML = function(el,html){
    let iframe = document.createElement('iframe');
    el.append(iframe);
    let doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    iframe.style.width = "100%";
    iframe.style.border = "0";
    utils.resizeIframeOnContent(iframe);
    return iframe;
  }

  utils.resizeIframeOnContent = function(iframe,h=true,w=false){
    if (h) iframe.height = iframe.contentWindow.document.body.scrollHeight;
    if (w) iframe.width = iframe.contentWindow.document.body.scrollWidth;
    return iframe;
  }


  utils.htmlToNode = function(html,allowMultiple=true,wrap=false) {
    const template = document.createElement('template');
    template.innerHTML = html.trim().replace(/\r?\n|\r/gm, "");
    const nNodes = template.content.childNodes.length;
    if (nNodes !== 1) {
      if(!allowMultiple){
        throw new Error(
            `html parameter must represent a single node; got ${nNodes}. ` +
            'Note that leading or trailing spaces around an element in your ' +
            'HTML, like " <img/> ", get parsed as text nodes neighbouring ' +
            'the element; call .trim() on your input to avoid this.'
        );
      } 
      if(wrap){
        template.content.wrapInner('<div></div>');
        return template.content.firstChild
      } else {
        return template.content
      }
    } else {
      return template.content.firstChild;
    }
  }
  /** Deprecated */
  utils.getStringAsElement = utils.getNodeFromString = utils.htmlToNode;

  Object.defineProperty(NodeList.prototype, 'filter', {
    value: function(selector){
      return [].filter.call(this, function(element) {
        return element.matches(selector);
      });
    }
  });
  Object.defineProperty(NodeList.prototype, 'indexOf', {
    value: function(item){
      let nl = this;
      if (item instanceof HTMLElement) 
        return Array.prototype.indexOf.call(nl,item);
      else
        return -1;
    }
  });
  Object.defineProperty(Node.prototype, 'trigger', {
    value: function(eventName){
      this.dispatchEvent(new Event(eventName));
    }
  });
  Object.defineProperty(Node.prototype, 'wrap', {
    value: function(wrapper){
      if (typeof wrapper === "string") {
        wrapper = utils.htmlToNode(wrapper);
      }
      if (this.nodeType == 1 && this.parentNode) {
        this.parentNode.insertBefore(wrapper, this);
        wrapper.appendChild(this);
      }
    }
  });
  Object.defineProperty(Node.prototype, 'wrapInner', {
    value: function(wrapper){
      if (typeof wrapper === "string") {
        wrapper = utils.htmlToNode(wrapper);
      }
      let div = this.appendChild(wrapper);
      while (this.firstChild !== wrapper) {
        wrapper.appendChild(this.firstChild);
      }
    }
  });
  Object.defineProperty(Node.prototype, 'getIndex', {
    value: function(){
      return Array.from(this.parentNode.children).indexOf(this);
    }
  });


  /**
   * adjust position of OOB tooltips
   */
  // TODO: move this to a tooltip component ?
  utils.adjustTooltips = function(){
    var framway = this;
    document.querySelectorAll('[tooltip]').forEach((el)=>{
      el.classList.remove('tooltipOffset--right','tooltipOffset--left')
      var container = utils.findParentWithCSS(el, 'overflow', ['hidden','auto']);
      if (window.getComputedStyle(container).position == 'static')
        container.style.position = 'relative';
      // console.log(el,container);
      if ((el.offsetLeft + (parseInt(window.getComputedStyle(el, ':before').width)/2)) > container.offsetWidth)
          el.classList.add('tooltipOffset--right')
      else if ((el.offsetLeft - (parseInt(window.getComputedStyle(el, ':before').width)/2)) < 0)
          el.classList.add('tooltipOffset--left')
    })
  };

  /**
  * Traverse the DOM upwards and checks the computed styles
  * of each element is passes. Compares the value of the 
  * requested property with the passed value and returns 
  * the element if the value is a match
  *
  * @param   {HTMLElement} element Element to start from.
  * @param   {string} property CSS property to research.
  * @param   {string} value Value to compare CSS property value with.
  * @returns {HTMLElement|null}
  */
  utils.findParentWithCSS = (element, property, value) => {
  while(element !== null) {
    const style = window.getComputedStyle(element);
    const propValue = style.getPropertyValue(property);
    if (value.includes(propValue)) {
      return element;
    }
      element = element.parentElement;
    }
    return document.body;
  };

  utils.isWithinViewport = function(el, partiallyVisible = false) {
    const { top, left, bottom, right } = el.getBoundingClientRect();
    const { innerHeight, innerWidth } = window;
    return partiallyVisible
      ? ((top > 0 && top < innerHeight) ||
          (bottom > 0 && bottom < innerHeight)) &&
          ((left > 0 && left < innerWidth) || (right > 0 && right < innerWidth))
      : top >= 0 && left >= 0 && bottom <= innerHeight && right <= innerWidth;
  };

  /**
   * [nextUntil description]
   * @param  {HTMLElement} element
   * @param  {String} selectors    
   * @param  {String} filter       
   * @return {Array} array of elements
   */
  utils.nextUntil = function(element, selectors, filter = "*") {
    const siblings = [];
    let next = element.nextElementSibling;
    while (next && !next.matches(selectors)) {
      if (next.matches(filter))
        siblings.push(next);
      next = next.nextElementSibling;
    }
    return siblings;
  }
  
  utils.monitorStick = function(el, stickyClass = "is-pinned", rootMargin = "-1px 0px 0px 0px"){
    const observer = new IntersectionObserver( 
      ([e]) => e.target.classList.toggle(stickyClass, e.intersectionRatio < 1),
      {
        // root: document.documentElement,
        rootMargin: rootMargin,
        threshold: [1]
      }
    );
    observer.observe(el)
  }

  // --> FORM VALIDATION
  
  /**
   * [checkForm description]
   * @param  {[type]}  el          [form container]
   * @param  {Boolean} renderError 
   */
  utils.checkForm = function(el,renderError = true,reportFormValidity = true){
    if (fw.debug) 
      fw.log('checkForm');
    if (el.nodeName == 'FORM')
      el.reportValidity()
    let inputs = Array.from(el.querySelectorAll('input,textarea,select')).filter((i)=>{
      return (i.name != "" && i.getAttribute('disabled') == null)
    })
    let errors =  el.querySelector('.error-container')  ?? false;
    let results = {
      valid: true,
      inputs: {}
    }

    for(let input of inputs){
      if (input.getAttribute('name') === undefined)
        continue;
      let valid = true;
      if(input.value == '' && input.getAttribute('required') !== null)
        valid = false;
      let inputRow = {
        'name'     : input.getAttribute('name').replace('[]', ''),
        'id'       : input.getAttribute('id'),
        'type'     : input.nodeName !== 'INPUT' ? input.nodeName.toLowerCase() : input.getAttribute('type'),
        'required' : input.getAttribute('required') !== null ? true : false,
        'value'    : input.value,
        'valid'    : input.validity.valid,
      };

      if (inputRow.type=="checkbox") {
        if (el.querySelectorAll('input[name="'+input.getAttribute('name')+'"]').length > 1) { // multiple checkbox, should return array of values
            inputRow.value = [];
            el.querySelectorAll('input[name="'+input.getAttribute('name')+'"]').forEach((i)=>{
                if (i.checked)
                    inputRow.value.push(i.getAttribute('value') ?? i);
            });
            if (inputRow.required === true && !inputRow.value.length)
                inputRow.valid = false;
        } else { // unique checkbox, should return 1 or 0
            inputRow.value = (input.checked) ? 1 : 0;
            if (inputRow.required === true && inputRow.value == 0)
                inputRow.valid = false;
        }
        console.table(inputRow);
      }
      
      // FORM VALIDATION
      if(input.required){  // regular required input
        if(inputRow.valid === false){
          // console.log(input, inputRow);
          results.valid = false;
        }
      }
      results.inputs[inputRow.name] = inputRow;
    }


    console.log( results.valid, results.inputs);
    return false;

    // =======================================================================================================================================

    $.each(inputs, function(index, input){
        if (input.getAttribute('name') === undefined)
          return false;
      
      var valid = true;
        if(input.value == '' && input.getAttribute('required') !== null)
          valid = false;
        var inputRow = {
          'name'     : input.getAttribute('name').replace('[]', ''),
          'id'       : input.getAttribute('id'),
          'type'     : input.nodeName !== 'INPUT' ? input.nodeName.toLowerCase() : input.getAttribute('type'),
          'required' : input.getAttribute('required') !== null ? true : false,
          'value'    : input.value,
          'valid'    : valid,
        };
        if($(input).is(':invalid')) // regular check if input is invalid, then result is false by default
            inputRow.valid = false;

        // SELECT MULTIPLE
        if (inputRow.type=='select' && input.hasAttribute('multiple')) {
          inputRow.value=Array.from(input.selectedOptions).map(v=>v.value);
        }
        
        // CHECKBOXES
        // multiple checkboxes all need the required attribute to be effectively tested
        if (inputRow.type == 'checkbox') {
            inputRow.valid = true;
            if (el.find('input').filter('[name="'+input.getAttribute('name')+'"]').length > 1) { // multiple checkbox, should return array of values
                inputRow.value = [];
                el.find('input').filter('[name="'+input.getAttribute('name')+'"]').each(function(){
                    if ($(this).isChecked())
                        inputRow.value.push(this.value);
                });
                if (inputRow.required === true && !inputRow.value.length)
                    inputRow.valid = false;
            } else { // unique checkbox, should return 1 or 0
                inputRow.value = ($(input).isChecked()) ? 1 : 0;
                if (inputRow.required === true && inputRow.value == 0)
                    inputRow.valid = false;
            }
        }
        // RADIOS
        // multiple radios all need the required attribute to be effectively tested
        if (inputRow.type == 'radio') {
            inputRow.valid = true;
            inputRow.value = false;
            el.find('input').filter('[name="'+input.getAttribute('name')+'"]').each(function(){
                if ($(this).isChecked())
                    inputRow.value = (this.value);
            });
            if (inputRow.required === true && !inputRow.value)
                inputRow.valid = false;
        }

        // FILEUPLOADER 
        if($(input).hasClass('fileUploader') && fw.components.includes('fileUploader')){
          var fileUploader = $(input).fileUploader('get');
            inputRow.valid = true;
          if (fileUploader.multiple) {
                inputRow.value = [];
            fileUploader.$wrapper.find('.fileUploader__input').each(function(){
              inputRow.value.push(this.value);
            });
            if ($(input).attr('required') && !inputRow.value.length)
                    inputRow.valid = false;
          } else {
            inputRow.value = fileUploader.$wrapper.find('.fileUploader__input').val();
            if ($(input).attr('required') && inputRow.value == '')
                    inputRow.valid = false;
          }
        }

        // DATEPICKERS
        if($(input).hasClass('datepicker') && fw.components.includes('datepicker')){
            inputRow.value = $(input).attr('data-tstamp');
        }

        // WIZARDS
        if($(input).hasClass('wizard') && fw.components.includes('wizard')){
          var wizardData    = $(input).wizard('get').getValue();
          inputRow.type     = 'wizard';
          inputRow.value    = wizardData.values;
          inputRow['valid'] = wizardData.valid;
          // if wizard's value is invalid, the form must not be sent. so the all form is considered invalid
          if (!wizardData.valid)
            results.valid = false;
        }


        // FORM VALIDATION
        if(input.required && !$(input).hasClass('nofill')){  // regular required input
            if(inputRow.valid === false){
              // console.log(input, inputRow);
              results.valid = false;
            }
            results.inputs[inputRow.name] = inputRow;
        } else { // input not required
            results.inputs[inputRow.name] = inputRow;
        }
        // console.log(inputRow);
    });
    
    // ERROR MANAGEMENT
    if(results.valid === false && renderError === true){  // display errors - the container need to have a div.error-container
      $.each(results.inputs, function(index, input){
        if(!input.valid){
          var labelError = utils.getInputLabel(input.id,input.name.replace('[]', ''));
          if (input.value == false) // assuming input's value is empty / falsy
            labelError = fw.labels.errors.inputs.empty[fw.lang].replace('%s',labelError);
          else  // assuming input's value is incorrect
            labelError = fw.labels.errors.inputs.incorrect[fw.lang].replace('%s',labelError);
          utils.renderError(input.name.replace('[]', ''),labelError,$errors);
        } else {
          utils.renderError(input.name.replace('[]', ''),false,$errors);
        }
      });
      } else { // form is valid, clean all error messages
        $.each(inputs, function(index, input){
          utils.renderError(input.name.replace('[]', ''),false,$errors);
      });
    }

    if (fw.debug) 
      console.table(results.inputs);

    return results;
  };

  utils.getInputLabel = function(inputID, placeholder=undefined){
    if($('#'+inputID).attr('type') == 'radio' || $('#'+inputID).attr('type') == 'checkbox'){
      if ($('#'+inputID).parent().children('label:not(for)').first().length) {}
        return $('#'+inputID).parent().children('label:not(for)').first().html().replace(':','').trim();
    }
    if($('label[for="'+inputID+'"]').first().length) // if exist, get label of the input
      return $('label[for="'+inputID+'"]').first().html().replace(':','').trim();
    else{
      if (placeholder !== undefined) 
        return placeholder;
      else 
        return inputID;
    }
  }

  /**
   * [renderError description]
   * @param  {[type]}  name    [error name]
   * @param  {Boolean} msg     [error message]
   * @param  {Boolean} el     [errors container]
   * @param  {Boolean} success [error status]
   */
  utils.renderError = function(name,msg=false,el=false,success=false){
    if (fw.debug) {
      console.log('renderError');
      console.log('name :',name);
      console.log('msg    :',msg);
      console.log('el    :',el!==false);
      console.log('success  :',success);
    }
    // no error container defined, so we use the notif system
    if (el === false){
      if(msg !== false){
        if (success===true){
          notif_fade.success(msg);
        } else {
          notif_fade.error(msg);
        }
      }
          return false;
    }
    // there is an error container, so we proceed 
    el = $(el);
    el.find('blockquote.'+name).fadeOut().remove();
    if (msg!==false) {
      el.append('<blockquote class="'+name+'"><p>'+msg+'</p></blockquote>');
      el.find('blockquote.'+name).hide().fadeIn();
      el.get(0).scrollIntoView({behavior: "smooth",block:"center",inline:"nearest"}); // need testing in modalFW
    }
  }




  // --> NOTIFICATIONS  // TODO
  function notifCleanMsg(str){
    if (str.includes('</html>')){
      let dial = utils.htmlToNode(`<dialog class=""><span class="close"><i class="fa fa-times"></i></span></dialog>`);
      dial.querySelector('.close').addEventListener('click',()=>{
        dial.close();
        dial.remove();
      })
      document.body.append(dial);
      dial.showModal()
      utils.appendIsolatedHTML(dial,str);
      str = 'Error';
    }
    return str;
  }

  /**
   * display a common notification
   * @type {Object}
   */
  global.notif = {
    error : function(str){
      // toastr.error(notifCleanMsg(str));
    },
    success : function(str){
      // toastr.success(str);
    },
    warning : function(str){
      // toastr.warning(str);
    },
    info : function(str){
      // toastr.info(str);
    },
  };

  return utils;
};



// TRASH BIN

/**
 * return a set of jQuery object filtered by the data attribute value submitted
 * @param  {[type]} prop [description]
 * @param  {[type]} val  [description]
 * @return {[type]}      [description]
 */
// $.fn.filterByData = function(prop, val) {
//  return this.filter(
//      function() { return $(this).data(prop)==val; }
//  );
// }

// // check end of scrolling
// $.fn.scrollEnd = function (callback, timeout) {
//     $(this).scroll(function () {
//         var $this = $(this);
//         if ($this.data('scrollTimeout')) {
//             clearTimeout($this.data('scrollTimeout'));
//         }
//         $this.data('scrollTimeout', setTimeout(callback, timeout));
//     });
// };

/**
 * check the state of a checkbox
 * @return {Boolean}
 */
// $.fn.isChecked = function () {
//   if ($(this).is(':checked')) return true;else return false;
// };

// $.event.special.destroyed = {
//   remove: function(o) {
//     if (o.handler) {
//       o.handler()
//     }
//   }
// };


module.exports = new Utils();